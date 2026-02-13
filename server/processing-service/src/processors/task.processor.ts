import { Injectable } from '@nestjs/common';

@Injectable()
export class TaskProcessor {
  async processTask(taskId: string) {
    // Simulate heavy work
    await new Promise((resolve) => setTimeout(resolve, 2000));
    return true;
  }
}
