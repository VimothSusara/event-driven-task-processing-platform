import { Injectable } from '@nestjs/common';
import { KafkaProducer } from 'src/kafka/kafka.producer';
import { TaskProcessor } from 'src/processors/task.processor';

export type Event = {
  taskId: string;
  userId: string;
  title: string;
};

@Injectable()
export class TaskConsumer {
  constructor(
    private readonly taskProcessor: TaskProcessor,
    private readonly producer: KafkaProducer,
  ) {}

  async handleTaskCreate(event: Event) {
    const { taskId, userId, title } = event;

    // emit processing start
    await this.producer.emit('task.processing', {
      taskId,
      userId,
      title,
      occurredAt: new Date().toISOString(),
    });

    // Do the work
    await this.taskProcessor.processTask(taskId);

    // emit processing completed
    await this.producer.emit('task.completed', {
      taskId,
      userId,
      title,
      occurredAt: new Date().toISOString(),
    });
  }
}
