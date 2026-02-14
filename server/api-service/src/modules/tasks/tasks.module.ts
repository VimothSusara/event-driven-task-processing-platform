import { Module } from '@nestjs/common';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { KafkaModule } from '../kafka/kafka.module';
import { TasksEventsController } from './tasks.events.controller';

@Module({
  imports: [KafkaModule],
  controllers: [TasksController, TasksEventsController],
  providers: [TasksService, PrismaService],
  exports: [TasksService],
})
export class TasksModule {}
