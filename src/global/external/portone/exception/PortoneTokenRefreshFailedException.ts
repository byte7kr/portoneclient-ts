import { HttpException, HttpStatus } from '@nestjs/common';
import { ApiResponseDto } from '../../../dto/ApiResponse.dto';
import { PortoneErrorCode, PortoneErrorMessage } from './code';

/**
 * PortOne 토큰 갱신 실패
 *
 * @description
 * - 토큰 갱신 요청 실패 시 발생
 * - HTTP 502 BAD_GATEWAY
 *
 * @throws HTTP 502
 */
export class PortoneTokenRefreshFailedException extends HttpException {
  constructor() {
    super(
      ApiResponseDto.error(
        PortoneErrorCode.TOKEN_REFRESH_FAILED,
        PortoneErrorMessage[PortoneErrorCode.TOKEN_REFRESH_FAILED],
      ),
      HttpStatus.BAD_GATEWAY,
    );
  }
}
