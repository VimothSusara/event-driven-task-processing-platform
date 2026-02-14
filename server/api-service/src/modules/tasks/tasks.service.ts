import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
  Inject,
  OnModuleInit,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { TaskStatus } from 'src/generated/prisma/enums';
import { TaskSelect } from 'src/selects/task.select';
import { KAFKA_CLIENT, KAFKA_TOPICS } from '../kafka/kafka.constants';
import { ClientKafka } from '@nestjs/microservices';
import { TaskCreatedEvent } from 'src/types/events/task.events';

@Injectable()
export class TasksService implements OnModuleInit {
  private readonly logger = new Logger(TasksService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Inject(KAFKA_CLIENT) private readonly kafkaClient: ClientKafka,
  ) {}

  async onModuleInit() {
    // Subscribe to topics we'll be emitting to (ensures topics exist)
    this.kafkaClient.subscribeToResponseOf(KAFKA_TOPICS.TASK_CREATED);

    await this.kafkaClient.connect();
    this.logger.log('Kafka client connected and topics subscribed');
  }

  async createTask(userId: string, title: string) {
    const task = await this.prisma.task.create({
      data: {
        title,
        userId,
        status: 'PENDING',
      },
      select: TaskSelect,
    });

    const event: TaskCreatedEvent = {
      taskId: task.id,
      userId,
      title: task.title,
      status: task.status,
      occurredAt: new Date().toISOString(),
    };

    try {
      // Using emit (fire and forget)
      this.kafkaClient.emit(KAFKA_TOPICS.TASK_CREATED, event);
      this.logger.log(`Task created event emitted: ${task.id}`);
    } catch (error) {
      this.logger.error(
        `Failed to emit task.created event: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }

    return task;
  }

  async getTasksByUser(userId: string) {
    return this.prisma.task.findMany({
      where: { userId, active: true },
      orderBy: { createdAt: 'desc' },
      select: TaskSelect,
    });
  }

  async getTaskById(taskId: string, userId: string) {
    const task = await this.prisma.task.findFirst({
      where: {
        id: taskId,
        userId,
        active: true,
      },
      select: TaskSelect,
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return task;
  }

  async updateTask(
    taskId: string,
    userId: string,
    status?: TaskStatus,
    title?: string,
  ) {
    // Verify task exists and belongs to user
    const task = await this.prisma.task.findFirst({
      where: {
        id: taskId,
        userId,
        active: true,
      },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    // Build update data object with only provided fields
    const updateData: { status?: TaskStatus; title?: string } = {};

    if (status !== undefined) {
      if (task.status === status) {
        throw new BadRequestException('Task already has the specified status');
      }
      updateData.status = status;
    }

    if (title !== undefined) {
      if (title.trim() === '') {
        throw new BadRequestException('Title cannot be empty');
      }
      updateData.title = title;
    }

    // If no fields to update, throw error
    if (Object.keys(updateData).length === 0) {
      throw new BadRequestException('No fields to update');
    }

    const updatedTask = await this.prisma.task.update({
      where: { id: taskId },
      data: updateData,
      select: TaskSelect,
    });

    return updatedTask;
  }

  async deleteTask(taskId: string, userId: string) {
    const task = await this.prisma.task.findFirst({
      where: {
        id: taskId,
        userId,
        active: true,
      },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return this.prisma.task.update({
      where: { id: taskId },
      data: { active: false },
      select: TaskSelect,
    });
  }

  /**
   * Update task status from event (internal use only)
   * This method bypasses user ownership checks and duplicate status validation
   * because events are trusted and should be idempotent
   */
  async updateTaskStatusFromEvent(
    taskId: string,
    status: TaskStatus,
  ): Promise<void> {
    try {
      const task = await this.prisma.task.findUnique({
        where: { id: taskId },
        select: { id: true, status: true },
      });

      if (!task) {
        this.logger.warn(`Task ${taskId} not found for status update`);
        return;
      }

      // Skip update if already at this status (idempotent)
      if (task.status === status) {
        this.logger.debug(`Task ${taskId} already has status ${status}`);
        return;
      }

      await this.prisma.task.update({
        where: { id: taskId },
        data: { status },
      });

      this.logger.log(`Task ${taskId} status updated to ${status}`);
    } catch (error) {
      this.logger.error(
        `Failed to update task ${taskId} status from event:`,
        error,
      );
      // Don't throw - we don't want to crash the consumer
    }
  }
}
