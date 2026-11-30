export interface ApiResponse<T> {
  data: T;
  message?: string;
  traceId?: string;
}

export interface PageRequest {
  page?: number;
  size?: number;
  sort?: string;
  search?: string;
}

export interface PageResponse<T> {
  items: T[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
}

export interface ApiProblem {
  status: number;
  title: string;
  detail: string;
  traceId?: string;
  validationErrors?: Record<string, string[]>;
}
