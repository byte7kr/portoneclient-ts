/**
 * 포트원 결제 취소 요청 인터페이스
 */
export interface PortonePaymentCancelRequest {
  /**
   * 상점 아이디
   */
  storeId?: string;

  /**
   * 취소 총 금액 (미입력시 전액 취소)
   */
  amount?: number;

  /**
   * 취소 금액 중 면세 금액
   */
  taxFreeAmount?: number;

  /**
   * 취소 금액 중 부가세액
   */
  vatAmount?: number;

  /**
   * 취소 사유
   */
  reason: string;

  /**
   * 취소 요청자
   */
  requester?: CancelRequester;

  /**
   * 프로모션 혜택 유지 옵션
   */
  promotionDiscountRetainOption?: PromotionDiscountRetainOption;

  /**
   * 결제 건의 취소 가능 잔액
   */
  currentCancellableAmount?: number;

  /**
   * 환불 계좌 정보 (가상계좌 결제 취소시 필요)
   */
  refundAccount?: RefundAccount;
}

/**
 * 취소 요청자 정보
 */
export interface CancelRequester {
  /**
   * 요청자 구분
   */
  type: 'CUSTOMER' | 'MERCHANT' | 'ADMIN';

  /**
   * 요청자 식별자
   */
  id?: string;

  /**
   * 요청자 이름
   */
  name?: string;
}

/**
 * 프로모션 혜택 유지 옵션
 */
export enum PromotionDiscountRetainOption {
  RETAIN = 'RETAIN',
  REVOKE = 'REVOKE',
}

/**
 * 환불 계좌 정보
 */
export interface RefundAccount {
  /**
   * 계좌 은행 코드
   */
  bank: string;

  /**
   * 계좌 번호
   */
  number: string;

  /**
   * 예금주
   */
  holderName: string;

  /**
   * 예금주 연락처 (스마트로 가상계좌 필수)
   */
  holderPhoneNumber?: string;
}
