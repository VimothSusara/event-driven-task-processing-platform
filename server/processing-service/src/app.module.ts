import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { KafkaModule } from './kafka/kafka.module';
import { ConfigModule } from '@nestjs/config';
import { TaskEventsController } from './controllers/task.events.controller';
import { TaskConsumer } from './consumers/task.consumer';
import { TaskProcessor } from './processors/task.processor';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `.env.${process.env.NODE_ENV || 'development'}`,
    }),
    KafkaModule,
  ],
  controllers: [AppController, TaskEventsController],
  providers: [AppService, TaskConsumer, TaskProcessor],
})
export class AppModule {}
