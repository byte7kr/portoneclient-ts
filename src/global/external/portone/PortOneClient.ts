import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosError, AxiosInstance, AxiosRequestConfig } from 'axios';
import { PortOneAuthResponse } from './dto/response/PortOneAuthResponse.interface';
import { PortOneRefundRequest } from './dto/request/PortOneRefundRequest.interface';
import { PortOneRefundResponse } from './dto/response/PortOneRefundResponse.interface';
import { PortoneConfigurationException } from './exception/PortoneConfigurationException';
import { PortoneAuthenticationFailedException } from './exception/PortoneAuthenticationFailedException';
import { PortoneRefreshTokenNotFoundException } from './exception/PortoneRefreshTokenNotFoundException';
import { PortoneTokenRefreshFailedException } from './exception/PortoneTokenRefreshFailedException';
import { PortonePaymentIdRequiredException } from './exception/PortonePaymentIdRequiredException';
import { PortoneInvalidResponseException } from './exception/PortoneInvalidResponseException';
import { PortoneCancelFailedException } from './exception/PortoneCancelFailedException';
import { PortoneApiErrorException } from './exception/PortoneApiErrorException';
import { PortoneUnknownErrorException } from './exception/PortoneUnknownErrorException';

/**
 * 포트원 API 클라이언트
 *
 * @description
 * - 포트원 인증 및 결제 취소 API 연동
 * - 액세스 토큰 자동 관리
 * - 환불 처리 기능
 */
@Injectable()
export class PortOneClient {
  private readonly logger = new Logger(PortOneClient.name);
  private readonly apiClient: AxiosInstance;
  private readonly baseUrl = 'https://api.portone.io';
  private readonly apiSecret: string;

  private accessToken: string | null = null;
  private refreshToken: string | null = null;
  private tokenExpiresAt: Date | null = null;

  constructor(private readonly configService: ConfigService) {
    const apiSecret = this.configService.get<string>('PORTONE_API_SECRET');
    if (!apiSecret) {
      throw new PortoneConfigurationException();
    }
    this.apiSecret = apiSecret;

    this.apiClient = axios.create({
      baseURL: this.baseUrl,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // 요청 인터셉터 - 토큰 자동 추가
    this.apiClient.interceptors.request.use(async (config) => {
      await this.ensureValidToken();
      if (this.accessToken) {
        config.headers.Authorization = `Bearer ${this.accessToken}`;
      }
      return config;
    });

    // 응답 인터셉터 - 토큰 만료시 재발급
    this.apiClient.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        if (error.response?.status === 401 && this.refreshToken) {
          try {
            await this.refreshAccessToken();
            // 원래 요청 재시도
            const originalRequest = error.config as AxiosRequestConfig;
            if (originalRequest.headers) {
              (
                originalRequest.headers as Record<string, string>
              ).Authorization = `Bearer ${this.accessToken}`;
            }
            return this.apiClient.request(originalRequest);
          } catch (refreshError) {
            this.logger.error('토큰 갱신 실패', refreshError);
            // 토큰 초기화 후 재인증
            this.clearTokens();
            await this.authenticate();
            const originalRequest = error.config as AxiosRequestConfig;
            if (originalRequest.headers) {
              (
                originalRequest.headers as Record<string, string>
              ).Authorization = `Bearer ${this.accessToken}`;
            }
            return this.apiClient.request(originalRequest);
          }
        }
        return Promise.reject(error);
      },
    );
  }

  /**
   * API Secret으로 인증 토큰 발급
   *
   * @description
   * - API Secret을 사용하여 액세스 토큰과 리프레시 토큰 발급
   * - 30분 유효기간의 액세스 토큰
   * - 1일 유효기간의 리프레시 토큰
   *
   * @returns Promise<PortOneAuthResponse> 인증 응답
   * @throws {Error} 인증 실패시
   */
  async authenticate(): Promise<PortOneAuthResponse> {
    try {
      this.logger.log('포트원 API 인증 시작');

      const response = await axios.post<PortOneAuthResponse>(
        `${this.baseUrl}/login/api-secret`,
        {
          apiSecret: this.apiSecret,
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        },
      );

      const { accessToken, refreshToken } = response.data;

      this.accessToken = accessToken;
      this.refreshToken = refreshToken;
      this.tokenExpiresAt = new Date(Date.now() + 29 * 60 * 1000); // 29분 후 만료로 설정

      this.logger.log('포트원 API 인증 성공');

      return { accessToken, refreshToken };
    } catch (error: unknown) {
      this.logger.error('포트원 API 인증 실패', error);
      throw new PortoneAuthenticationFailedException();
    }
  }

  /**
   * 리프레시 토큰으로 액세스 토큰 갱신
   *
   * @description
   * - 리프레시 토큰을 사용하여 새로운 액세스 토큰 발급
   * - 리프레시 토큰도 함께 갱신됨
   *
   * @returns Promise<PortOneAuthResponse> 갱신된 토큰
   * @throws {Error} 토큰 갱신 실패시
   */
  async refreshAccessToken(): Promise<PortOneAuthResponse> {
    if (!this.refreshToken) {
      throw new PortoneRefreshTokenNotFoundException();
    }

    try {
      this.logger.log('포트원 토큰 갱신 시작');

      const response = await axios.post<PortOneAuthResponse>(
        `${this.baseUrl}/token/refresh`,
        {
          refreshToken: this.refreshToken,
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        },
      );

      const { accessToken, refreshToken } = response.data;

      this.accessToken = accessToken;
      this.refreshToken = refreshToken;
      this.tokenExpiresAt = new Date(Date.now() + 29 * 60 * 1000); // 29분 후 만료로 설정

      this.logger.log('포트원 토큰 갱신 성공');

      return { accessToken, refreshToken };
    } catch (error: unknown) {
      this.logger.error('포트원 토큰 갱신 실패', error);
      throw new PortoneTokenRefreshFailedException();
    }
  }

  /**
   * 결제 취소 (환불) 요청
   *
   * @description
   * - 포트원을 통한 결제 취소 처리
   * - 전액 환불 또는 부분 환불 지원
   * - 가상계좌 환불시 계좌 정보 필수
   *
   * @param request - 환불 요청 정보
   * @returns Promise<PortOneRefundResponse> 환불 처리 결과
   * @throws {Error} 환불 처리 실패시
   */
  async cancelPayment(
    request: PortOneRefundRequest,
  ): Promise<PortOneRefundResponse> {
    try {
      this.logger.log('포트원 결제 취소 요청', {
        imp_uid: request.imp_uid,
        merchant_uid: request.merchant_uid,
        amount: request.amount,
        checksum: request.checksum,
        reason: request.reason,
      });

      // PortOne V2 API는 paymentId(imp_uid)를 URL에 포함시켜야 함
      const paymentId = request.imp_uid || request.merchant_uid;
      if (!paymentId) {
        throw new PortonePaymentIdRequiredException();
      }

      const response = await this.apiClient.post<PortOneRefundResponse>(
        `/payments/${paymentId}/cancel`,
        request,
      );

      const result: PortOneRefundResponse = response.data;

      this.logger.log('포트원 API 원본 응답', {
        statusCode: response.status,
        headers: response.headers,
        data: JSON.stringify(result),
      });

      // V2 API 응답 구조 확인
      if (!result.cancellation) {
        this.logger.error('포트원 결제 취소 실패 - 응답 구조 오류', {
          fullResponse: JSON.stringify(result),
        });
        throw new PortoneInvalidResponseException();
      }

      // 취소 상태 확인 (V2 API)
      if (result.cancellation.status !== 'SUCCEEDED') {
        this.logger.error('포트원 결제 취소 실패 - 취소 상태 오류', {
          status: result.cancellation.status,
          reason: result.cancellation.reason,
          fullResponse: JSON.stringify(result),
        });
        throw new PortoneCancelFailedException(
          `${result.cancellation.status} - ${result.cancellation.reason}`,
        );
      }

      this.logger.log('포트원 결제 취소 성공', {
        cancellationId: result.cancellation.id,
        pgCancellationId: result.cancellation.pgCancellationId,
        totalAmount: result.cancellation.totalAmount,
        cancelledAt: result.cancellation.cancelledAt,
      });

      return result;
    } catch (error: unknown) {
      // 에러 상세 정보 로깅
      if (axios.isAxiosError(error)) {
        this.logger.error('포트원 Axios 에러 상세', {
          message: error.message,
          code: error.code,
          status: error.response?.status,
          statusText: error.response?.statusText,
          responseHeaders: error.response?.headers,
          responseData: JSON.stringify(error.response?.data),
          requestConfig: {
            url: error.config?.url,
            method: error.config?.method,
            headers: error.config?.headers,
            data: error.config?.data as unknown,
          },
        });

        if (error.response?.data) {
          const errorData = error.response.data as {
            message?: string;
            error?: string;
            error_msg?: string;
          };

          // PortOne 에러 응답 구조 파싱
          const errorMessage: string =
            errorData.message ||
            errorData.error ||
            errorData.error_msg ||
            JSON.stringify(errorData);

          this.logger.error('포트원 에러 응답 파싱', {
            parsedMessage: errorMessage,
            rawData: JSON.stringify(errorData),
          });

          throw new PortoneApiErrorException(errorMessage);
        }
      }

      this.logger.error('포트원 결제 취소 처리 중 알 수 없는 오류', {
        errorType: error?.constructor?.name,
        errorMessage: error instanceof Error ? error.message : String(error),
        errorStack: error instanceof Error ? error.stack : undefined,
      });

      throw new PortoneUnknownErrorException();
    }
  }

  /**
   * 유효한 토큰 확보
   *
   * @description
   * - 토큰이 없거나 만료된 경우 새로 발급
   * - 토큰이 유효한 경우 그대로 사용
   */
  private async ensureValidToken(): Promise<void> {
    if (!this.accessToken || this.isTokenExpired()) {
      if (this.refreshToken) {
        try {
          await this.refreshAccessToken();
        } catch (error) {
          await this.authenticate();
        }
      } else {
        await this.authenticate();
      }
    }
  }

  /**
   * 토큰 만료 여부 확인
   */
  private isTokenExpired(): boolean {
    if (!this.tokenExpiresAt) {
      return true;
    }
    return new Date() >= this.tokenExpiresAt;
  }

  /**
   * 토큰 정보 초기화
   */
  private clearTokens(): void {
    this.accessToken = null;
    this.refreshToken = null;
    this.tokenExpiresAt = null;
  }

  /**
   * 현재 토큰 상태 확인
   */
  getTokenStatus(): {
    hasAccessToken: boolean;
    hasRefreshToken: boolean;
    isExpired: boolean;
    expiresAt: Date | null;
  } {
    return {
      hasAccessToken: !!this.accessToken,
      hasRefreshToken: !!this.refreshToken,
      isExpired: this.isTokenExpired(),
      expiresAt: this.tokenExpiresAt,
    };
  }
}
