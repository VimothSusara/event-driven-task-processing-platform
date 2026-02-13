import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EachMessagePayload, Kafka } from 'kafkajs';
import { TaskConsumer } from 'src/consumers/task.consumer';

@Injectable()
export class KafkaConsumer implements OnModuleInit {
  private readonly logger = new Logger(KafkaConsumer.name);

  constructor(
    private readonly taskConsumer: TaskConsumer,
    private readonly configService: ConfigService,
  ) {}

  async onModuleInit() {
    try {
      const kafkaBroker =
        this.configService.get<string>('KAFKA_BROKER') ?? 'localhost:9092';

      const kafka = new Kafka({
        clientId: 'processing-service',
        brokers: [kafkaBroker],
        retry: {
          initialRetryTime: 300,
          retries: 8,
          maxRetryTime: 30000,
        },
      });

      const consumer = kafka.consumer({
        groupId: 'processing-group',
      });

      await consumer.connect();
      this.logger.log('Kafka consumer connected');

      await consumer.subscribe({ topic: 'task.created', fromBeginning: true });
      this.logger.log('Subscribed to task.created topic');

      await consumer.run({
        // eachMessage: this.
      });
    } catch (error) {
      this.logger.error('Failed to initialize Kafka consumer', error);
      throw error;
    }
  }

  private async handleMessage(payload: EachMessagePayload): Promise<void> {
    const { topic, partition, message } = payload;

    try {
        const event = this.parseMessage<TaskCreatedEvent>
    } catch (error) {
        
    }
  }
}
