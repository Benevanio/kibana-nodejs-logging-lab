export interface LogSinkEntry {
  application: string;
  level: string;
  message: string;
  service: string;
  userId?: string;
  createdAt: string;
  metadata?: Record<string, unknown>;
}

export interface LogSink {
  write(entry: LogSinkEntry): Promise<void>;
}
