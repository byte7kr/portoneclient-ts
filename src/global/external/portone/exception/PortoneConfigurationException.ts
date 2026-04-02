import { HttpException, HttpStatus } from '@nestjs/common';
import { ApiResponseDto } from '../../../dto/ApiResponse.dto';
import { PortoneErrorCode, PortoneErrorMessage } from './code';

/**
 * PortOne 설정 오류
 *
 * @description
 * - 환경변수 PORTONE_API_SECRET 미설정 시 발생
 * - HTTP 500 INTERNAL_SERVER_ERROR
 *
 * @throws HTTP 500
 */
export class PortoneConfigurationException extends HttpException {
  constructor() {
    super(
      ApiResponseDto.error(
        PortoneErrorCode.CONFIGURATION_ERROR,
        PortoneErrorMessage[PortoneErrorCode.CONFIGURATION_ERROR],
      ),
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
  }
}
