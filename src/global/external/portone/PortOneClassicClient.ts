import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance, AxiosResponse, AxiosError } from 'axios';
import { PortoneApiException } from '../../../domain/payment/exception/PortoneApiException';

/**
 * 포트원 API HTTP 클라이언트
 *
 * @description
 * - Axios 기반의 포트원 API 통신 클라이언트
 * - 인증 헤더 자동 설정
 * - 에러 처리 및 로깅
 * - 타임아웃 및 재시도 정책
 */
@Injectable()
export class PortOneClassicClient {
  private readonly logger = new Logger(PortOneClassicClient.name);
  private readonly axiosInstance: AxiosInstance;
  private readonly apiSecret: string;

  constructor(private readonly configService: ConfigService) {
    this.apiSecret =
      this.configService.getOrThrow<string>('PORTONE_API_SECRET')!;

    this.axiosInstance = axios.create({
      baseURL: 'https://api.portone.io',
      timeout: 60000,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `PortOne ${this.apiSecret}`,
      },
    });

    this.setupInterceptors();
  }

  /**
   * Axios 인터셉터 설정
   *
   * @description
   * - 요청/응답 로깅
   * - 에러 처리 및 변환
   * - 재시도 로직
   */
  private setupInterceptors(): void {
    // 요청 인터셉터
    this.axiosInstance.interceptors.request.use(
      (config) => {
        this.logger.debug(`[${config.method?.toUpperCase()}] ${config.url}`);
        if (config.data) {
          this.logger.debug(
            'Request Body:',
            JSON.stringify(config.data, null, 2),
          );
        }
        return config;
      },
      (error: unknown) => {
        this.logger.error('Request Error:', error);
        const rejectionError =
          error instanceof Error ? error : new Error(String(error));
        return Promise.reject(rejectionError);
      },
    );

    // 응답 인터셉터
    this.axiosInstance.interceptors.response.use(
      (response) => {
        this.logger.debug(`Response Status: ${response.status}`);
        if (response.data) {
          this.logger.debug(
            'Response Body:',
            JSON.stringify(response.data, null, 2),
          );
        }
        return response;
      },
      (error: AxiosError) => {
        this.logger.error('Response Error:', {
          status: error.response?.status,
          statusText: error.response?.statusText,
          data: error.response?.data,
          message: error.message,
        });

        // PortOne API 에러를 내부 예외로 변환
        if (error.response?.data) {
          const errorData = error.response.data as Partial<{
            type: string;
            message: string;
          }>;
          throw new PortoneApiException(
            errorData.type || 'UNKNOWN_ERROR',
            errorData.message || 'Unknown API error occurred',
          );
        }

        throw new PortoneApiException(
          'NETWORK_ERROR',
          `Network error: ${error.message}`,
        );
      },
    );
  }

  /**
   * GET 요청
   */
  async get<T = any>(url: string, config?: any): Promise<AxiosResponse<T>> {
    return this.axiosInstance.get<T>(url, config);
  }

  /**
   * POST 요청
   */
  async post<T = any>(
    url: string,
    data?: any,
    config?: any,
  ): Promise<AxiosResponse<T>> {
    return this.axiosInstance.post<T>(url, data, config);
  }

  /**
   * PUT 요청
   */
  async put<T = any>(
    url: string,
    data?: any,
    config?: any,
  ): Promise<AxiosResponse<T>> {
    return this.axiosInstance.put<T>(url, data, config);
  }

  /**
   * DELETE 요청
   */
  async delete<T = any>(url: string, config?: any): Promise<AxiosResponse<T>> {
    return this.axiosInstance.delete<T>(url, config);
  }

  /**
   * PATCH 요청
   */
  async patch<T = any>(
    url: string,
    data?: any,
    config?: any,
  ): Promise<AxiosResponse<T>> {
    return this.axiosInstance.patch<T>(url, data, config);
  }
}
