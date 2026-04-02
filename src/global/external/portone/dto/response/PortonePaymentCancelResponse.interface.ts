/**
 * 포트원 결제 취소 응답 인터페이스
 */
export interface PortonePaymentCancelResponse {
  /**
   * 취소 내역
   */
  cancellation: PaymentCancellation;
}

/**
 * 결제 취소 내역
 */
export interface PaymentCancellation {
  /**
   * 취소 내역 아이디
   */
  id: string;

  /**
   * PG사 취소 내역 아이디
   */
  pgCancellationId?: string;

  /**
   * 취소 총 금액
   */
  totalAmount: number;

  /**
   * 취소 면세 금액
   */
  taxFreeAmount: number;

  /**
   * 취소 부가세액
   */
  vatAmount?: number;

  /**
   * 취소 사유
   */
  reason: string;

  /**
   * 취소 일시
   */
  cancelledAt: string;

  /**
   * 취소 요청 일시
   */
  requestedAt: string;

  /**
   * 취소 상태
   */
  status: PaymentCancellationStatus;

  /**
   * 취소 요청자
   */
  requester?: CancelRequester;
}

/**
 * 결제 취소 상태
 */
export enum PaymentCancellationStatus {
  /**
   * 취소 성공
   */
  SUCCEEDED = 'SUCCEEDED',

  /**
   * 취소 실패
   */
  FAILED = 'FAILED',

  /**
   * 취소 요청됨 (비동기 처리 중)
   */
  REQUESTED = 'REQUESTED',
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
