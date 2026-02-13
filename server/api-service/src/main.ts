import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import * as cookieParser from 'cookie-parser';
import { ConfigService } from '@nestjs/config';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  // Connecting Kafka Microservice
  const kafkaBroker =
    configService.get<string>('KAFKA_BROKER') || 'localhost:9092';

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.KAFKA,
    options: {
      client: {
        clientId: 'api-service',
        brokers: [kafkaBroker],
        connectionTimeout: 3000,
        retry: {
          initialRetryTime: 300,
          retries: 8,
          maxRetryTime: 30000,
        },
      },
      consumer: {
        groupId: 'api-service-group',
        sessionTimeout: 30000,
        heartbeatInterval: 3000,
        allowAutoTopicCreation: true,
      },
    },
  });

  const config = new DocumentBuilder()
    .setTitle('API Service')
    .setDescription('API Service for Event Driven Task Processing Platform')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'Authorization',
        description: 'Enter JWT token',
        in: 'header',
      },
      'access-token',
    )
    .addCookieAuth('refreshToken', {
      type: 'apiKey',
      in: 'cookie',
      name: 'refreshToken',
    })
    .build();

  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, documentFactory());

  app.use(cookieParser());
  app.enableCors({
    origin: configService.get<string>('CLIENT_URL') ?? 'http://localhost:36001',
    credentials: true,
  });

  // Enable validation globally
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Strip properties that don't have decorators
      forbidNonWhitelisted: true, // Throw error if non-whitelisted properties exist
      transform: true, // Automatically transform payloads to DTO instances
    }),
  );

  await app.startAllMicroservices();

  const port = configService.get<number>('PORT') || 35001;
  await app.listen(port);
}
bootstrap().catch((err) => {
  console.error('Error on application bootstrap: ', err);
  process.exit(1);
});
