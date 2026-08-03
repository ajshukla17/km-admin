export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data: T;
  statusCode?: number;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  statusCode?: number;
  errors?: Record<string, string[]>;
}
