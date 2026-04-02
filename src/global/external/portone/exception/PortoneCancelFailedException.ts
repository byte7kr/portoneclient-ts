import { HttpException, HttpStatus } from '@nestjs/common';
import { ApiResponseDto } from '../../../dto/ApiResponse.dto';
import { PortoneErrorCode, PortoneErrorMessage } from './code';

/**
 * PortOne 결제 취소 실패
 *
 * @description
 * - 결제 취소 요청 실패 시 발생
 * - 동적 메시지 지원 (상세 오류 메시지 전달 가능)
 * - HTTP 502 BAD_GATEWAY
 *
 * @param detailMessage - 상세 오류 메시지 (선택)
 * @throws HTTP 502
 */
export class PortoneCancelFailedException extends HttpException {
  constructor(detailMessage?: string) {
    const message = detailMessage
      ? `${PortoneErrorMessage[PortoneErrorCode.CANCEL_FAILED]}: ${detailMessage}`
      : PortoneErrorMessage[PortoneErrorCode.CANCEL_FAILED];

    super(
      ApiResponseDto.error(PortoneErrorCode.CANCEL_FAILED, message),
      HttpStatus.BAD_GATEWAY,
    );
  }
}
