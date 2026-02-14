export const KAFKA_CLIENT = 'KAFKA_CLIENT';

export const KAFKA_TOPICS = {
  TASK_CREATED: 'task.created',
  TASK_PROCESSING: 'task.processing',
  TASK_COMPLETED: 'task.completed',
  TASK_FAILED: 'task.failed',
} as const;

export const KAFKA_CONSUMER_GROUPS = {
  PROCESSING_SERVICE: 'processing-group',
} as const;
