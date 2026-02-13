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
    // Subscribe to response topics if needed.
    // this.kafkaClient.subscribeToResponseOf(KAFKA_TOPICS.TASK_CREATED);

    await this.kafkaClient.connect();
    this.logger.log('Kafka client connected.');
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
      this.logger.error(`Failed to emit task.created event: ${error.message}`);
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
}
