export enum PortoneErrorCode {
  // 설정 관련 에러 (Configuration)
  CONFIGURATION_ERROR = 'TRIP_CORE_HE_GLB_PORTONE_C001',
  UNKNOWN_ERROR = 'TRIP_CORE_HE_GLB_PORTONE_C002',

  // 인증 관련 에러 (Authentication)
  AUTHENTICATION_FAILED = 'TRIP_CORE_HE_GLB_PORTONE_A001',
  TOKEN_REFRESH_FAILED = 'TRIP_CORE_HE_GLB_PORTONE_A002',

  // 일반 에러 (General)
  REFRESH_TOKEN_NOT_FOUND = 'TRIP_CORE_HE_GLB_PORTONE_G001',

  // 검증 에러 (Validation)
  PAYMENT_ID_REQUIRED = 'TRIP_CORE_HE_GLB_PORTONE_V001',

  // 네트워크/외부 API 에러 (Network)
  INVALID_RESPONSE = 'TRIP_CORE_HE_GLB_PORTONE_N001',
  CANCEL_FAILED = 'TRIP_CORE_HE_GLB_PORTONE_N002',
  API_ERROR = 'TRIP_CORE_HE_GLB_PORTONE_N003',
}

export const PortoneErrorMessage = {
  // 설정 관련 에러
  [PortoneErrorCode.CONFIGURATION_ERROR]: '포트원 API 시크릿 설정이 필요합니다',
  [PortoneErrorCode.UNKNOWN_ERROR]:
    '포트원 처리 중 알 수 없는 오류가 발생했습니다',

  // 인증 관련 에러
  [PortoneErrorCode.AUTHENTICATION_FAILED]: '포트원 API 인증에 실패했습니다',
  [PortoneErrorCode.TOKEN_REFRESH_FAILED]: '포트원 토큰 갱신에 실패했습니다',

  // 일반 에러
  [PortoneErrorCode.REFRESH_TOKEN_NOT_FOUND]:
    '포트원 리프레시 토큰이 존재하지 않습니다',

  // 검증 에러
  [PortoneErrorCode.PAYMENT_ID_REQUIRED]:
    '결제 ID(imp_uid 또는 merchant_uid)가 필요합니다',

  // 네트워크/외부 API 에러
  [PortoneErrorCode.INVALID_RESPONSE]:
    '포트원 API 응답 형식이 올바르지 않습니다',
  [PortoneErrorCode.CANCEL_FAILED]: '포트원 결제 취소에 실패했습니다',
  [PortoneErrorCode.API_ERROR]: '포트원 API 오류가 발생했습니다',
} as const;
