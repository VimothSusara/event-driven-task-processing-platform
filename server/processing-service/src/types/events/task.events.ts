export interface TaskCreatedEvent {
  taskId: string;
  userId: string;
  title: string;
  status: string;
  occurredAt: string;
}

export interface TaskProcessingEvent {
  taskId: string;
  userId: string;
  title: string;
  occurredAt: string;
}

export interface TaskCompletedEvent {
  taskId: string;
  userId: string;
  title: string;
  occurredAt: string;
}

export interface TaskFailedEvent {
  taskId: string;
  userId: string;
  title: string;
  error: string;
  occurredAt: string;
}
