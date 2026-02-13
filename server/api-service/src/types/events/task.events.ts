export type TaskCreatedEvent = {
  taskId: string;
  userId: string;
  title: string;
  status: string;
  occurredAt: string;
};

export type TaskProcessingEvent = {
  taskId: string;
  userId: string;
  title: string;
  occurredAt: string;
};

export type TaskCompletedEvent = {
  taskId: string;
  userId: string;
  title: string;
  occurredAt: string;
};

export type TaskFailedEvent = {
  taskId: string;
  userId: string;
  title: string;
  error: string;
  occurredAt: string;
};
