import { HttpException, HttpStatus } from '@nestjs/common';
import { ApiResponseDto } from '../../../dto/ApiResponse.dto';
import { PortoneErrorCode, PortoneErrorMessage } from './code';

/**
 * PortOne API 오류
 *
 * @description
 * - PortOne API 호출 시 오류 발생
 * - 동적 메시지 지원 (상세 오류 메시지 전달 가능)
 * - HTTP 502 BAD_GATEWAY
 *
 * @param detailMessage - 상세 오류 메시지 (선택)
 * @throws HTTP 502
 */
export class PortoneApiErrorException extends HttpException {
  constructor(detailMessage?: string) {
    const message = detailMessage
      ? `${PortoneErrorMessage[PortoneErrorCode.API_ERROR]}: ${detailMessage}`
      : PortoneErrorMessage[PortoneErrorCode.API_ERROR];

    super(
      ApiResponseDto.error(PortoneErrorCode.API_ERROR, message),
      HttpStatus.BAD_GATEWAY,
    );
  }
}
