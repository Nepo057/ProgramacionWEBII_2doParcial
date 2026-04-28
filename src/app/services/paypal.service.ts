import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Product } from '../models/producto.model';

export interface PaypalOrderRequest {
  items: Product[];
  total: number;
}

export interface PaypalOrderResponse {
  id: string;
  status?: string;
}

export interface PaypalConfigResponse {
  clientId: string;
  currency: string;
}

@Injectable({ providedIn: 'root' })
export class PaypalService {
  private apiUrl = 'http://localhost:3000/api/paypal';

  constructor(private http: HttpClient) {}

  obtenerConfig(): Observable<PaypalConfigResponse> {
    return this.http.get<PaypalConfigResponse>(`${this.apiUrl}/config`);
  }

  crearOrden(payload: PaypalOrderRequest): Observable<PaypalOrderResponse> {
    return this.http.post<PaypalOrderResponse>(`${this.apiUrl}/crear-orden`, payload);
  }

  capturarOrden(orderId: string): Observable<unknown> {
    return this.http.post<unknown>(`${this.apiUrl}/capturar-orden`, { orderId });
  }
}
