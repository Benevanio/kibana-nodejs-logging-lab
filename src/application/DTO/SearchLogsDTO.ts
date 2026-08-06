export interface SearchLogsDTO {
  application?: string;
  level?: string;
  service?: string;
  from?: string;
  to?: string;
  text?: string;
  page?: number;
  size?: number;
}
