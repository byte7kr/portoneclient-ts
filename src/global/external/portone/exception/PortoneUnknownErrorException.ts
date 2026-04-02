import { HttpException, HttpStatus } from '@nestjs/common';
import { ApiResponseDto } from '../../../dto/ApiResponse.dto';
import { PortoneErrorCode, PortoneErrorMessage } from './code';

/**
 * PortOne 알 수 없는 오류
 *
 * @description
 * - 예상하지 못한 오류 발생 시 사용
 * - HTTP 500 INTERNAL_SERVER_ERROR
 *
 * @throws HTTP 500
 */
export class PortoneUnknownErrorException extends HttpException {
  constructor() {
    super(
      ApiResponseDto.error(
        PortoneErrorCode.UNKNOWN_ERROR,
        PortoneErrorMessage[PortoneErrorCode.UNKNOWN_ERROR],
      ),
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
  }
}
