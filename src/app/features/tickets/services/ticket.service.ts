import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface Ticket {
  id: number;
  bookingId: number;
  customerId: number;
  eventId: number;
  ticketCode: string;
  seatNumber?: string;
  status: string;
  qrCodeUrl?: string;
  issuedAt: string;
  scannedAt?: string;
  // Optional enriched fields if present
  eventName?: string;
  eventDate?: string;
  eventLocation?: string;
  createdAt?: string;
}

@Injectable({
  providedIn: 'root'
})
export class TicketService {
  private readonly apiUrl = `${environment.apiUrl}/tickets`;

  constructor(private http: HttpClient) {}

  getTicketsByCustomerId(customerId: number): Observable<Ticket[]> {
    return this.http.get<Ticket[]>(`${this.apiUrl}/customer/${customerId}`);
  }

  getTicketsByBookingId(bookingId: number): Observable<Ticket[]> {
    return this.http.get<Ticket[]>(`${this.apiUrl}/booking/${bookingId}`);
  }

  getTicketByCode(code: string): Observable<Ticket> {
    return this.http.get<Ticket>(`${this.apiUrl}/code/${code}`);
  }

  getTicketById(id: number): Observable<Ticket> {
    return this.http.get<Ticket>(`${this.apiUrl}/${id}`);
  }

  downloadTicketByCode(ticketCode: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/download/${ticketCode}`, { responseType: 'blob' });
  }

  cancelTicket(id: number): Observable<Ticket> {
    return this.http.put<Ticket>(`${this.apiUrl}/${id}/cancel`, {});
  }
}
