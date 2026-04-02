import { HttpException, HttpStatus } from '@nestjs/common';
import { ApiResponseDto } from '../../../dto/ApiResponse.dto';
import { PortoneErrorCode, PortoneErrorMessage } from './code';

/**
 * PortOne API 응답 형식 오류
 *
 * @description
 * - API 응답 형식이 예상과 다를 때 발생
 * - HTTP 502 BAD_GATEWAY
 *
 * @throws HTTP 502
 */
export class PortoneInvalidResponseException extends HttpException {
  constructor() {
    super(
      ApiResponseDto.error(
        PortoneErrorCode.INVALID_RESPONSE,
        PortoneErrorMessage[PortoneErrorCode.INVALID_RESPONSE],
      ),
      HttpStatus.BAD_GATEWAY,
    );
  }
}
