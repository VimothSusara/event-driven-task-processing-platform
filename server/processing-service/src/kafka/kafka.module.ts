import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { KAFKA_CLIENT } from 'src/constants/kafka.constants';

@Module({
  imports: [
    ClientsModule.registerAsync([
      {
        name: KAFKA_CLIENT,
        imports: [ConfigModule],
        useFactory: (configService: ConfigService) => ({
          transport: Transport.KAFKA,
          options: {
            client: {
              clientId: 'processing-service-producer',
              brokers: [
                configService.get<string>('KAFKA_BROKER') || 'localhost:9092',
              ],
              connectionTimeout: 3000,
              retry: {
                initialRetryTime: 100,
                retries: 5,
              },
            },
            producer: {
              allowAutoTopicCreation: true,
              idempotent: true,
              maxInFlightRequests: 5,
              transactionTimeout: 30000,
            },
          },
        }),
        inject: [ConfigService],
      },
    ]),
  ],
  exports: [ClientsModule],
})
export class KafkaModule {}
