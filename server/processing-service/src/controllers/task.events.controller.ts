import { Controller, Logger } from '@nestjs/common';
import {
  EventPattern,
  Payload,
  Ctx,
  KafkaContext,
} from '@nestjs/microservices';
import { TaskConsumer } from 'src/consumers/task.consumer';
import { KAFKA_TOPICS } from 'src/constants/kafka.constants';
import { TaskCreatedEvent } from 'src/types/events/task.events';

@Controller()
export class TaskEventsController {
  private readonly logger = new Logger(TaskEventsController.name);

  constructor(private readonly taskConsumer: TaskConsumer) {}

  @EventPattern(KAFKA_TOPICS.TASK_CREATED)
  async handleTaskCreated(
    @Payload() event: TaskCreatedEvent,
    @Ctx() context: KafkaContext,
  ) {
    const { taskId } = event;
    const message = context.getMessage();
    const topic = context.getTopic();
    const partition = context.getPartition();

    this.logger.log(
      `Received task.created event for task ${taskId} from topic ${topic}, partition ${partition}, offset ${message.offset}`,
    );

    try {
      await this.taskConsumer.handleTaskCreate(event);
    } catch (error) {
      this.logger.error(
        `Error handling task.created event for task ${taskId}:`,
        error,
      );
      throw error; // Kafka will retry based on retry configuration
    }
  }
}
