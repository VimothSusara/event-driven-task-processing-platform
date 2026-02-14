import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';

async function bootstrap() {
  const logger = new Logger('Bootstrap');

  // Create the application context to access ConfigService
  const appContext = await NestFactory.createApplicationContext(AppModule);
  const configService = appContext.get(ConfigService);
  const kafkaBroker =
    configService.get<string>('KAFKA_BROKER') || 'localhost:9092';
  await appContext.close();

  // Create microservice (no HTTP server)
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AppModule,
    {
      transport: Transport.KAFKA,
      options: {
        client: {
          clientId: 'processing-service',
          brokers: [kafkaBroker],
          connectionTimeout: 3000,
          retry: {
            initialRetryTime: 300,
            retries: 8,
            maxRetryTime: 30000,
          },
        },
        consumer: {
          groupId: 'processing-group',
          sessionTimeout: 30000,
          heartbeatInterval: 3000,
          allowAutoTopicCreation: true,
        },
      },
    },
  );

  await app.listen();
  logger.log('🚀 Processing Service microservice is running');
  logger.log(`📡 Kafka connected to: ${kafkaBroker}`);
  logger.log('👂 Listening for task.created events...');
}

bootstrap().catch((err) => {
  console.error('Error on application bootstrap: ', err);
  process.exit(1);
});
