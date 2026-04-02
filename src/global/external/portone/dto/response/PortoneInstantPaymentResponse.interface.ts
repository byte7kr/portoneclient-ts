import { PortoneAmount } from './PortoneAmount.interface';

/**
 * 포트원 수기 결제 응답
 */
export interface PortoneInstantPaymentResponse {
  payment: {
    id: string;
    status: string;
    amount: PortoneAmount;
    paidAt: string;
  };
}
