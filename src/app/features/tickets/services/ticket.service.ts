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
  eventName: string;
  eventDate: string;
  eventLocation: string;
  status: string;
  qrCodeUrl?: string;
  createdAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class TicketService {
  private apiUrl = `${environment.apiUrl}/tickets`;

  constructor(private http: HttpClient) {}

  getTicketsByCustomerId(customerId: number): Observable<Ticket[]> {
    return this.http.get<Ticket[]>(`${this.apiUrl}/customer/${customerId}`);
  }

  getTicketByCode(code: string): Observable<Ticket> {
    return this.http.get<Ticket>(`${this.apiUrl}/code/${code}`);
  }

  getTicketById(id: number): Observable<Ticket> {
    return this.http.get<Ticket>(`${this.apiUrl}/${id}`);
  }
}
