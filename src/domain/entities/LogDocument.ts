export interface LogDocumentProps {
  id: string;
  application: string;
  level: string;
  message: string;
  service: string;
  userId?: string;
  createdAt: Date;
  metadata?: Record<string, unknown>;
}

export class LogDocument {
  constructor(private readonly props: LogDocumentProps) {}

  get id(): string {
    return this.props.id;
  }

  get application(): string {
    return this.props.application;
  }

  get level(): string {
    return this.props.level;
  }

  get message(): string {
    return this.props.message;
  }

  get service(): string {
    return this.props.service;
  }

  get userId(): string | undefined {
    return this.props.userId;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get metadata(): Record<string, unknown> | undefined {
    return this.props.metadata;
  }

  toPrimitives(): LogDocumentProps {
    return { ...this.props };
  }
}
