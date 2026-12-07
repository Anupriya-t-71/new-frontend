export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}
export interface Pagination {
  page: number;
  limit: number;
  total: number;
}
export interface SessionUser {
  id: string;
  name: string;
  role: string;
}
