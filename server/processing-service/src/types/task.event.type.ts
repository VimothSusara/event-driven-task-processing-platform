export type TaskCreatedEvent = {
  taskId: string;
  userId: string;
  title: string;
  occurredAt: string;
};

export type KafkaMessage<T> = {
  topic: string;
  partition: number;
  message: {
    value: T;
    key?: string;
    timestamp: number;
  };
};

export type TaskEventPayload = TaskCreatedEvent;
