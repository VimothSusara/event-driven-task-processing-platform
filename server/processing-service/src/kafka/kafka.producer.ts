import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Kafka, Producer } from 'kafkajs';

@Injectable()
export class KafkaProducer implements OnModuleDestroy, OnModuleInit {
  private producer: Producer;
  private configService: ConfigService;

  async onModuleInit() {
    const kafkaBroker =
      this.configService.get<string>('KAFKA_BROKER') ?? 'localhost:9092';

    const kafka = new Kafka({
      clientId: 'processing-service',
      brokers: [kafkaBroker],
    });

    this.producer = kafka.producer();
    await this.producer.connect();
  }

  async emit(topic: string, payload: unknown) {
    await this.producer.send({
      topic,
      messages: [{ value: JSON.stringify(payload) }],
    });
  }

  async onModuleDestroy() {
    await this.producer.disconnect();
  }
}
