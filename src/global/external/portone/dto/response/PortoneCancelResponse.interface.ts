/**
 * 포트원 취소 API 응답
 */
export interface PortoneCancelResponse {
  cancellation: {
    id: string;
    pgCancellationId?: string;
    totalAmount: number;
    taxFreeAmount: number;
    vatAmount?: number;
    reason: string;
    cancelledAt: string;
    requestedAt: string;
  };
}
