export interface CreateLogDTO {
  application: string;
  level: string;
  message: string;
  service: string;
  userId?: string;
  createdAt?: string;
  metadata?: Record<string, unknown>;
}
