import { Controller, Logger } from '@nestjs/common';
import { TasksService } from './tasks.service';
import {
  Ctx,
  EventPattern,
  KafkaContext,
  Payload,
} from '@nestjs/microservices';
import { KAFKA_TOPICS } from '../kafka/kafka.constants';
import { TaskProcessingEvent } from 'src/types/events/task.events';

@Controller()
export class TasksEventsController {
  private readonly logger = new Logger(TasksEventsController.name);

  constructor(private readonly tasksService: TasksService) {}

  @EventPattern(KAFKA_TOPICS.TASK_PROCESSING)
  async handleTaskProcessing(
    @Payload() event: TaskProcessingEvent,
    @Ctx() context: KafkaContext,
  ) {
    const { taskId, userId, title } = event;
    const message = context.getMessage();
    const topic = context.getTopic();
    const partition = context.getPartition();

    this.logger.log(
      `Received task.processing event for task ${taskId} from topic ${topic}, partition ${partition}, offset ${message.offset}`,
    );

    try {
      await this.tasksService.updateTask(taskId, userId, 'PROCESSING', title);
      this.logger.log(`Task ${taskId} status updated to PROCESSING`);
    } catch (error) {
      this.logger.error(`Failed to update task ${taskId} status:`, error);
    }
  }

  @EventPattern(KAFKA_TOPICS.TASK_COMPLETED)
  async handleTaskCompleted(
    @Payload() event: TaskProcessingEvent,
    @Ctx() context: KafkaContext,
  ) {
    const { taskId, userId, title } = event;
    const message = context.getMessage();
    const topic = context.getTopic();
    const partition = context.getPartition();

    this.logger.log(
      `Received task.completed event for task ${taskId} from topic ${topic}, partition ${partition}, offset ${message.offset}`,
    );

    try {
      await this.tasksService.updateTask(taskId, userId, 'COMPLETED', title);
      this.logger.log(`Task ${taskId} status updated to COMPLETED`);
    } catch (error) {
      this.logger.error(`Failed to update task ${taskId} status:`, error);
    }
  }

  @EventPattern(KAFKA_TOPICS.TASK_FAILED)
  async handleTaskFailed(
    @Payload() event: TaskProcessingEvent,
    @Ctx() context: KafkaContext,
  ) {
    const { taskId, userId, title } = event;
    const message = context.getMessage();
    const topic = context.getTopic();
    const partition = context.getPartition();

    this.logger.log(
      `Received task.failed event for task ${taskId} from topic ${topic}, partition ${partition}, offset ${message.offset}`,
    );

    try {
      await this.tasksService.updateTask(taskId, userId, 'FAILED', title);
      this.logger.log(`Task ${taskId} status updated to FAILED`);
    } catch (error) {
      this.logger.error(`Failed to update task ${taskId} status:`, error);
    }
  }
}
