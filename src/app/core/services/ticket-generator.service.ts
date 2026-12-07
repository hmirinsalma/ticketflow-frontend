import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface GenerateTicketsRequest {
  bookingId: number;
  eventId: number;
  customerId: number;
  quantity: number;
}

export interface Ticket {
  id: number;
  bookingId: number;
  eventId: number;
  customerId: number;
  ticketCode: string;
  qrCodeUrl: string;
  seatNumber?: string;
  status: string;
  createdAt: string;
  scannedAt?: string;
}

@Injectable({
  providedIn: 'root'
})
export class TicketGeneratorService {
  private apiUrl = `${environment.apiUrl}/tickets`;

  constructor(private http: HttpClient) {}

  /**
   * Générer tickets automatiquement après paiement réussi
   */
  generateTicketsForBooking(bookingId: number, eventId: number, customerId: number, quantity: number): Observable<Ticket[]> {
    const requests: Observable<Ticket>[] = [];
    
    // Créer une demande pour chaque ticket
    for (let i = 0; i < quantity; i++) {
      const request = {
        bookingId,
        eventId,
        customerId,
        seatNumber: `SEAT-${i + 1}`
      };
      requests.push(this.http.post<Ticket>(this.apiUrl, request));
    }

    // Retourner tous les tickets générés (simulation)
    return this.http.post<Ticket[]>(`${this.apiUrl}/batch`, {
      bookingId,
      eventId,
      customerId,
      quantity
    });
  }

  /**
   * Récupérer les tickets d'une réservation
   */
  getTicketsByBookingId(bookingId: number): Observable<Ticket[]> {
    return this.http.get<Ticket[]>(`${this.apiUrl}/booking/${bookingId}`);
  }

  /**
   * Télécharger un ticket en PDF (simulation)
   */
  downloadTicket(ticketId: number): void {
    window.open(`${this.apiUrl}/${ticketId}/download`, '_blank');
  }

  /**
   * Télécharger tous les tickets d'une réservation (simulation)
   */
  downloadAllTickets(bookingId: number): void {
    window.open(`${this.apiUrl}/booking/${bookingId}/download-all`, '_blank');
  }
}
