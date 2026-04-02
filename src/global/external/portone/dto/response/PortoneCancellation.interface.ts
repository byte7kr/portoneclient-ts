/**
 * 포트원 취소 내역 정보
 */
export interface PortoneCancellation {
  status?: string;
  id: string;
  pgCancellationId?: string;
  totalAmount: number;
  taxFreeAmount: number;
  vatAmount?: number;
  reason: string;
  cancelledAt: string;
  requestedAt: string;
  receiptUrl?: string;
  trigger?: string;
}
