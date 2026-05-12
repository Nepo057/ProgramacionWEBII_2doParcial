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

<<<<<<< HEAD
export interface StockLine {
  id: number;
  quantity: number;
}

=======
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06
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

<<<<<<< HEAD
  capturarOrden(orderId: string, items: StockLine[]): Observable<unknown> {
    return this.http.post<unknown>(`${this.apiUrl}/capturar-orden`, { orderId, items });
=======
  capturarOrden(orderId: string): Observable<unknown> {
    return this.http.post<unknown>(`${this.apiUrl}/capturar-orden`, { orderId });
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06
  }
}
