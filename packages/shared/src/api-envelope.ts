export interface ApiMeta {
  page?: number;
  pageSize?: number;
  total?: number;
  timezone?: string;
  requestId?: string;
  [key: string]: unknown;
}

export interface ApiErrorBody {
  code: string;
  message: string;
  details?: unknown;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  meta: ApiMeta | null;
  error: ApiErrorBody | null;
}

export function okResponse<T>(data: T, meta: ApiMeta | null = null): ApiResponse<T> {
  return {
    success: true,
    data,
    meta,
    error: null
  };
}

export function errorResponse(
  code: string,
  message: string,
  details?: unknown
): ApiResponse<null> {
  return {
    success: false,
    data: null,
    meta: null,
    error: details !== undefined ? { code, message, details } : { code, message }
  };
}
