/**
 * 포트원 금액 정보
 */
export interface PortoneAmount {
  total: number;
  taxFree: number;
  vat?: number;
  currency: string;
}
