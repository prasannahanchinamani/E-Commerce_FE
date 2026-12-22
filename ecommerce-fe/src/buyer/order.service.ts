import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API } from '../core/apiservice';
import {
  ApiResponse,
  CancelOrderRequest,
  CreateOrderRequest,
  OrderResponse,
  OrderStatus,
  PagedApiResponse,
} from './order.models';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${API}/buyer/orders`;

  createOrder(payload: CreateOrderRequest): Observable<ApiResponse<OrderResponse>> {
    return this.http.post<ApiResponse<OrderResponse>>(this.baseUrl, payload);
  }

  listOrders(options?: {
    status?: OrderStatus | '';
    page?: number;
    size?: number;
  }): Observable<PagedApiResponse<OrderResponse>> {
    let params = new HttpParams()
      .set('page', String(options?.page ?? 0))
      .set('size', String(options?.size ?? 10));

    if (options?.status) {
      params = params.set('status', options.status);
    }

    return this.http.get<PagedApiResponse<OrderResponse>>(this.baseUrl, { params });
  }

  getOrder(id: number): Observable<ApiResponse<OrderResponse>> {
    return this.http.get<ApiResponse<OrderResponse>>(`${this.baseUrl}/${id}`);
  }

  cancelOrder(id: number, payload: CancelOrderRequest): Observable<ApiResponse<OrderResponse>> {
    return this.http.put<ApiResponse<OrderResponse>>(`${this.baseUrl}/${id}/cancel`, payload);
  }

  confirmDelivery(id: number): Observable<ApiResponse<OrderResponse>> {
    return this.http.post<ApiResponse<OrderResponse>>(
      `${this.baseUrl}/${id}/confirm-delivery`,
      {}
    );
  }
}