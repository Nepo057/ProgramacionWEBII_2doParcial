import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface SendReceiptPayload {
  to: string;
  customerName?: string;
  orderId?: string;
  xmlContent: string;
  total?: number;
}

export interface SendReceiptResponse {
  ok: boolean;
  messageId?: string;
}

@Injectable({ providedIn: 'root' })
export class EmailService {
  private apiUrl = 'http://localhost:3000/api/email';
  private http = inject(HttpClient);

  enviarRecibo(payload: SendReceiptPayload): Observable<SendReceiptResponse> {
    return this.http.post<SendReceiptResponse>(`${this.apiUrl}/recibo`, payload);
  }
}
