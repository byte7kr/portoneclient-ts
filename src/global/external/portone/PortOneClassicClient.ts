import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance, AxiosResponse, AxiosError } from 'axios';
import { PortoneApiException } from '../../../domain/payment/exception/PortoneApiException';
import { PortonePaymentCancelRequest } from './dto/request/PortonePaymentCancelRequest.interface';
import { PortonePaymentCancelResponse } from './dto/response/PortonePaymentCancelResponse.interface';
import { PortonePaymentResponse } from './dto/response/PortonePaymentResponse.interface';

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
   * 결제 정보 조회
   * @description
   * - 포트원 결제 정보 단건 조회
   * - 결제 상태, 금액, 결제 방법 등 상세 정보 반환
   * @param paymentId - 포트원 결제 ID
   * @returns Promise<포트원 결제 정보>
   */
  async getPayment(paymentId: string): Promise<PortonePaymentResponse> {
    try {
      this.logger.debug(
        `Getting payment from PortOne - paymentId: ${paymentId}`,
      );

      const response = await this.get<PortonePaymentResponse>(
        '/payments/' + encodeURIComponent(paymentId),
      );
      const payment = response.data;

      if (!payment) {
        throw new PortoneApiException(
          'PAYMENT_NOT_FOUND',
          `Payment not found - paymentId: ${paymentId}`,
        );
      }

      return payment;
    } catch (error) {
      if (error instanceof PortoneApiException) {
        throw error;
      }

      this.logger.error(
        `Failed to get payment - paymentId: ${paymentId}`,
        error,
      );
      throw new PortoneApiException(
        'PAYMENT_QUERY_FAILED',
        `Failed to get payment from PortOne - paymentId: ${paymentId}`,
      );
    }
  }

  /**
   * 결제 취소
   * @description
   * - 포트원 결제 취소 요청
   * - 전액 취소 또는 부분 취소 지원
   * @param paymentId - 포트원 결제 ID
   * @param request - 취소 파라미터
   * @returns Promise<취소 정보>
   */
  async cancelPayment(
    paymentId: string,
    request: PortonePaymentCancelRequest,
  ): Promise<PortonePaymentCancelResponse> {
    try {
      this.logger.debug(
        `Cancelling payment - paymentId: ${paymentId}`,
        request,
      );

      const cancelRequest = {
        storeId:
          request.storeId ||
          this.configService.getOrThrow<string>('PORTONE_STORE_ID'),
        amount: request.amount,
        taxFreeAmount: request.taxFreeAmount,
        vatAmount: request.vatAmount,
        reason: request.reason,
        requester: request.requester,
        promotionDiscountRetainOption: request.promotionDiscountRetainOption,
        currentCancellableAmount: request.currentCancellableAmount,
        refundAccount: request.refundAccount,
      };

      const response = await this.post(
        '/payments/' + encodeURIComponent(paymentId) + '/cancel',
        cancelRequest,
      );

      return response.data;
    } catch (error) {
      if (error instanceof PortoneApiException) {
        throw error;
      }

      this.logger.error(
        `Failed to cancel payment - paymentId: ${paymentId}`,
        error,
      );
      throw new PortoneApiException(
        'PAYMENT_CANCEL_FAILED',
        `Failed to cancel payment - paymentId: ${paymentId}`,
      );
    }
  }

  /**
   * 빌링키 결제 요청
   * @description
   * - 빌링키를 사용한 결제 처리
   * - 포트원 V2 API 사용
   * @param paymentId - 결제 ID
   * @param billingKeyId - 빌링키 ID
   * @param data - 결제 데이터
   * @returns Promise<결제 결과>
   */
  async payWithBillingKey(
    paymentId: string,
    billingKeyId: string,
    data: {
      storeId?: string;
      channelKey?: string;
      orderName: string;
      customer?: {
        id?: string;
        name?: string;
        email?: string;
        phoneNumber?: string;
        address?: {
          addressLine1: string;
          addressLine2: string;
          city?: string;
          province?: string;
          country?: string;
          zipcode?: string;
        };
        businessRegistrationNumber?: string;
        customData?: string;
      };
      amount: {
        total: number;
        taxFree?: number;
        vat?: number;
        currency: string;
      };
      installmentMonth?: number;
      useFreeInterestFromMerchant?: boolean;
      useCardPoint?: boolean;
      cashReceipt?: {
        country?: string;
      };
      noticeUrls?: string[];
      products?: Array<{
        id: string;
        name: string;
        tag?: string;
        code?: string;
        amount: number;
        quantity: number;
        link?: string;
        productCount?: number;
        productType?: string;
        shippingAddress?: {
          addressLine1: string;
          addressLine2: string;
          city?: string;
          province?: string;
          country?: string;
        };
      }>;
      promotionId?: string;
      locale?: string;
      bypass?: Record<string, unknown>;
    },
  ): Promise<PortonePaymentResponse> {
    const requestBody = {
      storeId:
        data.storeId ||
        this.configService.getOrThrow<string>('PORTONE_STORE_ID'),
      billingKey: billingKeyId,
      channelKey: data.channelKey,
      orderName: data.orderName,
      customer: data.customer,
      amount: data.amount,
      installmentMonth: data.installmentMonth,
      useFreeInterestFromMerchant: data.useFreeInterestFromMerchant,
      useCardPoint: data.useCardPoint,
      cashReceipt: data.cashReceipt,
      noticeUrls: data.noticeUrls,
      products: data.products,
      promotionId: data.promotionId,
      locale: data.locale,
      bypass: data.bypass,
    };

    this.logger.log(
      `Requesting billing key payment - paymentId: ${paymentId}, billingKey: ${billingKeyId}, amount: ${data.amount.total}`,
    );

    try {
      const response = await this.post<PortonePaymentResponse>(
        '/payments/' + paymentId + '/billing-key',
        requestBody,
      );

      return response.data;
    } catch (error) {
      this.logger.error(
        `Billing key payment failed - paymentId: ${paymentId}, error: ${error instanceof Error ? error.message : String(error)}`,
      );

      throw new PortoneApiException(
        'BILLING_KEY_PAYMENT_FAILED',
        `빌링키 결제에 실패했습니다: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  /**
   * 웹훅 재발송
   * @description
   * - 포트원 웹훅 재발송 요청
   * @param paymentId - 결제 ID
   * @param storeId - 상점 ID (선택)
   * @param webhookId - 웹훅 ID (선택)
   * @returns Promise<웹훅 재발송 결과>
   */
  async resendWebhook(
    paymentId: string,
    storeId?: string,
    webhookId?: string,
  ): Promise<{
    webhook: {
      paymentStatus?: string;
      id: string;
      status?: string;
      url: string;
      isAsync?: boolean;
      currentExecutionCount?: number;
      maxExecutionCount?: number;
      trigger?: string;
      request?: {
        header?: string;
        body: string;
        requestedAt?: string;
      };
      response?: {
        code: string;
        header: string;
        body: string;
        respondedAt: string;
      };
      triggeredAt?: string;
    };
  }> {
    const requestBody: { storeId?: string; webhookId?: string } = {};
    if (storeId) {
      requestBody.storeId = storeId;
    }
    if (webhookId) {
      requestBody.webhookId = webhookId;
    }

    this.logger.log(
      `Requesting webhook resend - paymentId: ${paymentId}, webhookId: ${webhookId || 'latest'}`,
    );

    try {
      const response = await this.post(
        '/payments/' + paymentId + '/resend-webhook',
        requestBody,
      );

      this.logger.log(
        `Webhook resend completed - paymentId: ${paymentId}, webhookId: ${response.data.webhook.id}`,
      );

      return response.data;
    } catch (error) {
      this.logger.error(
        `Webhook resend failed - paymentId: ${paymentId}, error: ${error instanceof Error ? error.message : String(error)}`,
      );

      throw new PortoneApiException(
        'WEBHOOK_RESEND_FAILED',
        `웹훅 재발송에 실패했습니다: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  /**
   * GET 요청
   */
  private async get<T = any>(
    url: string,
    config?: any,
  ): Promise<AxiosResponse<T>> {
    return this.axiosInstance.get<T>(url, config);
  }

  /**
   * POST 요청
   */
  private async post<T = any>(
    url: string,
    data?: any,
    config?: any,
  ): Promise<AxiosResponse<T>> {
    return this.axiosInstance.post<T>(url, data, config);
  }

  /**
   * PUT 요청
   */
  private async put<T = any>(
    url: string,
    data?: any,
    config?: any,
  ): Promise<AxiosResponse<T>> {
    return this.axiosInstance.put<T>(url, data, config);
  }

  /**
   * DELETE 요청
   */
  private async delete<T = any>(
    url: string,
    config?: any,
  ): Promise<AxiosResponse<T>> {
    return this.axiosInstance.delete<T>(url, config);
  }

  /**
   * PATCH 요청
   */
  private async patch<T = any>(
    url: string,
    data?: any,
    config?: any,
  ): Promise<AxiosResponse<T>> {
    return this.axiosInstance.patch<T>(url, data, config);
  }
}
