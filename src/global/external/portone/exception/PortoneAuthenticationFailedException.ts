import { HttpException, HttpStatus } from '@nestjs/common';
import { ApiResponseDto } from '../../../dto/ApiResponse.dto';
import { PortoneErrorCode, PortoneErrorMessage } from './code';

/**
 * PortOne API 인증 실패
 *
 * @description
 * - 포트원 API 인증 실패 시 발생
 * - HTTP 502 BAD_GATEWAY
 *
 * @throws HTTP 502
 */
export class PortoneAuthenticationFailedException extends HttpException {
  constructor() {
    super(
      ApiResponseDto.error(
        PortoneErrorCode.AUTHENTICATION_FAILED,
        PortoneErrorMessage[PortoneErrorCode.AUTHENTICATION_FAILED],
      ),
      HttpStatus.BAD_GATEWAY,
    );
  }
}
