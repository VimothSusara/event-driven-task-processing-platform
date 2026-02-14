import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { TaskProcessor } from 'src/processors/task.processor';
import { KAFKA_CLIENT, KAFKA_TOPICS } from 'src/constants/kafka.constants';
import {
  TaskCreatedEvent,
  TaskProcessingEvent,
  TaskCompletedEvent,
  TaskFailedEvent,
} from 'src/types/events/task.events';

@Injectable()
export class TaskConsumer implements OnModuleInit {
  private readonly logger = new Logger(TaskConsumer.name);

  constructor(
    private readonly taskProcessor: TaskProcessor,
    @Inject(KAFKA_CLIENT) private readonly kafkaClient: ClientKafka,
  ) {}

  async onModuleInit() {
    // Subscribe to topics we'll be emitting to (ensures topics exist)
    this.kafkaClient.subscribeToResponseOf(KAFKA_TOPICS.TASK_PROCESSING);
    this.kafkaClient.subscribeToResponseOf(KAFKA_TOPICS.TASK_COMPLETED);
    this.kafkaClient.subscribeToResponseOf(KAFKA_TOPICS.TASK_FAILED);

    await this.kafkaClient.connect();
    this.logger.log('Kafka producer connected and topics subscribed');
  }

  async handleTaskCreate(event: TaskCreatedEvent) {
    const { taskId, userId, title } = event;

    try {
      // Emit processing start
      const processingEvent: TaskProcessingEvent = {
        taskId,
        userId,
        title,
        occurredAt: new Date().toISOString(),
      };

      this.kafkaClient.emit(KAFKA_TOPICS.TASK_PROCESSING, processingEvent);
      this.logger.log(`Task ${taskId} processing started`);

      // Do the work
      await this.taskProcessor.processTask(taskId);

      // Emit processing completed
      const completedEvent: TaskCompletedEvent = {
        taskId,
        userId,
        title,
        occurredAt: new Date().toISOString(),
      };

      this.kafkaClient.emit(KAFKA_TOPICS.TASK_COMPLETED, completedEvent);
      this.logger.log(`Task ${taskId} completed successfully`);
    } catch (error) {
      this.logger.error(`Task ${taskId} processing failed:`, error);

      // Emit processing failed
      const failedEvent: TaskFailedEvent = {
        taskId,
        userId,
        title,
        error: error instanceof Error ? error.message : 'Unknown error',
        occurredAt: new Date().toISOString(),
      };

      this.kafkaClient.emit(KAFKA_TOPICS.TASK_FAILED, failedEvent);
    }
  }
}
