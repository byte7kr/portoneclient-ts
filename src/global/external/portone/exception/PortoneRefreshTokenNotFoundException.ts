import { HttpException, HttpStatus } from '@nestjs/common';
import { ApiResponseDto } from '../../../dto/ApiResponse.dto';
import { PortoneErrorCode, PortoneErrorMessage } from './code';

/**
 * PortOne 리프레시 토큰 없음
 *
 * @description
 * - 리프레시 토큰이 존재하지 않을 때 발생
 * - HTTP 500 INTERNAL_SERVER_ERROR
 *
 * @throws HTTP 500
 */
export class PortoneRefreshTokenNotFoundException extends HttpException {
  constructor() {
    super(
      ApiResponseDto.error(
        PortoneErrorCode.REFRESH_TOKEN_NOT_FOUND,
        PortoneErrorMessage[PortoneErrorCode.REFRESH_TOKEN_NOT_FOUND],
      ),
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
  }
}
