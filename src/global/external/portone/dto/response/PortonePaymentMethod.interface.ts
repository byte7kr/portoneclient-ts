/**
 * 포트원 결제 수단 정보
 */
export interface PortonePaymentMethod {
  type: string;
  card?: {
    brand?: string;
    type?: string;
    number?: string;
    installmentMonth?: number;
    approvalNumber?: string;
    receiptUrl?: string;
  };
  virtualAccount?: {
    accountType?: string;
    bank?: string;
    accountNumber?: string;
    dueDate?: string;
    refundStatus?: string;
  };
}
