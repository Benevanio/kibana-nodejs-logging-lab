import { LogDocument } from '../entities/LogDocument';

export interface SearchLogFilters {
  application?: string;
  level?: string;
  service?: string;
  from?: Date;
  to?: Date;
  text?: string;
  page: number;
  size: number;
}

export interface SearchLogResult {
  items: LogDocument[];
  total: number;
  page: number;
  size: number;
}

export interface LogRepository {
  create(document: LogDocument): Promise<LogDocument>;
  findById(id: string): Promise<LogDocument | null>;
  search(filters: SearchLogFilters): Promise<SearchLogResult>;
  delete(id: string): Promise<boolean>;
}
