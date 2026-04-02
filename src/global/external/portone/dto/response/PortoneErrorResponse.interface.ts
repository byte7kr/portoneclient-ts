/**
 * 포트원 API 에러 응답
 */
export interface PortoneErrorResponse {
  message?: string;
  error?: {
    code?: string;
    message?: string;
  };
}
