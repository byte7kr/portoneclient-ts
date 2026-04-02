import { HttpException, HttpStatus } from '@nestjs/common';
import { ApiResponseDto } from '../../../dto/ApiResponse.dto';
import { PortoneErrorCode, PortoneErrorMessage } from './code';

/**
 * PortOne 결제 ID 누락
 *
 * @description
 * - 결제 ID가 제공되지 않았을 때 발생
 * - HTTP 400 BAD_REQUEST
 *
 * @throws HTTP 400
 */
export class PortonePaymentIdRequiredException extends HttpException {
  constructor() {
    super(
      ApiResponseDto.error(
        PortoneErrorCode.PAYMENT_ID_REQUIRED,
        PortoneErrorMessage[PortoneErrorCode.PAYMENT_ID_REQUIRED],
      ),
      HttpStatus.BAD_REQUEST,
    );
  }
}
