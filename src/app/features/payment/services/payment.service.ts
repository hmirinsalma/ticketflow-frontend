import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface Payment {
  id: number;
  bookingId: number;
  amount: number;
  currency: string;
  method: string;
  status: string;
  transactionId: string;
  createdAt: string;
}

export interface CreatePaymentRequest {
  bookingId: number;
  amount: number;
  currency: string;
  method: string;
}

@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  private readonly apiUrl = `${environment.apiUrl}/payments`;
  private readonly ticketsApiUrl = `${environment.apiUrl}/tickets`;

  constructor(private http: HttpClient) {}

  createPayment(request: CreatePaymentRequest): Observable<Payment> {
    return this.http.post<Payment>(this.apiUrl, request);
  }

  completePayment(paymentId: number): Observable<Payment> {
    return this.http.post<Payment>(`${this.apiUrl}/${paymentId}/complete`, {});
  }

  simulatePayment(paymentId: number, outcome: 'SUCCESS' | 'FAILED' | 'CANCELLED'): Observable<Payment> {
    return this.http.post<Payment>(`${this.apiUrl}/${paymentId}/simulate`, { outcome });
  }

  refundPayment(paymentId: number): Observable<Payment> {
    return this.http.post<Payment>(`${this.apiUrl}/${paymentId}/refund`, {});
  }

  getPaymentById(id: number): Observable<Payment> {
    return this.http.get<Payment>(`${this.apiUrl}/${id}`);
  }

  getPaymentsByBookingId(bookingId: number): Observable<Payment[]> {
    return this.http.get<Payment[]>(`${this.apiUrl}/booking/${bookingId}`);
  }

  downloadTicketByBooking(bookingId: number): Observable<Blob> {
    return this.http.get(`${this.ticketsApiUrl}/booking/${bookingId}/download`, {
      responseType: 'blob'
    });
  }

  downloadTicket(bookingId: number): Observable<Blob> {
    return this.downloadTicketByBooking(bookingId);
  }
}
