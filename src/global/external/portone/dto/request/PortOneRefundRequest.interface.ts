/**
 * 포트원 환불 요청 DTO
 */
export interface PortOneRefundRequest {
  imp_uid?: string; // 포트원 거래 고유번호 (우선순위 높음)
  merchant_uid?: string; // 가맹점 주문번호
  amount?: number; // 환불금액 (미입력시 전액환불)
  checksum?: number; // 환불가능금액 검증용
  reason: string; // 환불사유
  refund_holder?: string; // 가상계좌 환불시 예금주명
  refund_bank?: string; // 가상계좌 환불시 은행코드
  refund_account?: string; // 가상계좌 환불시 계좌번호
}
