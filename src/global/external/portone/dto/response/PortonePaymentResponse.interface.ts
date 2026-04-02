import { PortoneAmount } from './PortoneAmount.interface';
import { PortonePaymentMethod } from './PortonePaymentMethod.interface';
import { PortoneCancellation } from './PortoneCancellation.interface';

/**
 * 포트원 결제 조회 응답
 */
export interface PortonePaymentResponse {
  id: string;
  status: string;
  amount: PortoneAmount;
  paymentMethod?: PortonePaymentMethod;
  paidAt?: string;
  failedAt?: string;
  cancelledAt?: string;
  customer?: {
    id?: string;
    name?: string;
    email?: string;
    phone?: string;
  };
  customData?: string;
  pgProvider?: string;
  pgTxId?: string;
  receiptUrl?: string;
  failureReason?: string;
  cancellations?: PortoneCancellation[];
}
