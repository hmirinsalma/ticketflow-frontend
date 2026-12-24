import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Booking } from '../../../core/models/booking.model';

export interface CreateBookingRequest {
  customerId: number;
  eventId: number;
  quantity: number;
  idempotencyKey?: string;
}

@Injectable({
  providedIn: 'root'
})
export class BookingService {
  private readonly apiUrl = `${environment.apiUrl}/bookings`;

  constructor(private http: HttpClient) {}

  createBooking(request: CreateBookingRequest): Observable<Booking> {
    const payload: CreateBookingRequest = {
      ...request,
      idempotencyKey: request.idempotencyKey || `bk-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
    };
    return this.http.post<Booking>(this.apiUrl, payload);
  }

  getBookingById(id: number): Observable<Booking> {
    return this.http.get<Booking>(`${this.apiUrl}/${id}`);
  }

  getMyBookings(customerId?: number): Observable<Booking[]> {
    let params = new HttpParams();
    if (customerId) {
      params = params.set('customerId', String(customerId));
    }
    return this.http.get<Booking[]>(`${this.apiUrl}/my-bookings`, { params });
  }

  getBookingsByCustomer(customerId: number): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${this.apiUrl}/customer/${customerId}`);
  }

  confirmBooking(id: number): Observable<Booking> {
    return this.http.put<Booking>(`${this.apiUrl}/${id}/confirm`, {});
  }

  cancelBooking(id: number): Observable<Booking> {
    return this.http.post<Booking>(`${this.apiUrl}/${id}/cancel`, {});
  }
}
