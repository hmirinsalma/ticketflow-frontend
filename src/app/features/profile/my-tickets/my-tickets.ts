import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TicketService, Ticket } from '../../tickets/services/ticket.service';
import { AuthService } from '../../../core/services/auth.service';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-my-tickets',
  standalone: true,
  imports: [CommonModule, LoadingSpinnerComponent],
  styleUrl: './my-tickets.scss',
  templateUrl: './my-tickets.html',
})
export class MyTickets implements OnInit {
  tickets: Ticket[] = [];
  loading = false;
  error: string | null = null;
  customerId: number = 0;

  constructor(
    private ticketService: TicketService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadCustomerId();
    this.loadTickets();
  }

  loadCustomerId(): void {
    // Récupérer l'ID du customer connecté depuis le AuthService
    const user = this.authService.getCurrentUser();
    if (user && user.id) {
      this.customerId = user.id;
    }
  }

  loadTickets(): void {
    if (!this.customerId) {
      this.error = 'Utilisateur non identifié';
      return;
    }

    this.loading = true;
    this.error = null;

    this.ticketService.getTicketsByCustomerId(this.customerId).subscribe({
      next: (tickets) => {
        this.tickets = tickets;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement des tickets';
        this.loading = false;
        console.error('Error loading tickets:', err);
        this.cdr.detectChanges();
      }
    });
  }

  getStatusClass(status: string): string {
    switch (status.toUpperCase()) {
      case 'ACTIVE':
      case 'VALID':
        return 'status-active';
      case 'USED':
      case 'SCANNED':
        return 'status-used';
      case 'CANCELLED':
        return 'status-cancelled';
      case 'EXPIRED':
        return 'status-expired';
      default:
        return 'status-default';
    }
  }

  getStatusLabel(status: string): string {
    switch (status.toUpperCase()) {
      case 'ACTIVE':
      case 'VALID':
        return 'Actif';
      case 'USED':
      case 'SCANNED':
        return 'Utilisé';
      case 'CANCELLED':
        return 'Annulé';
      case 'EXPIRED':
        return 'Expiré';
      default:
        return status;
    }
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  downloadTicket(ticket: Ticket): void {
    // Logique de téléchargement du ticket (PDF, etc.)
    console.log('Télécharger le ticket:', ticket.ticketCode);
    alert(`Téléchargement du ticket ${ticket.ticketCode} en cours...`);
  }

  viewQrCode(ticket: Ticket): void {
    // Logique pour afficher le QR code en grand
    console.log('Afficher QR code:', ticket.qrCodeUrl);
    if (ticket.qrCodeUrl) {
      window.open(ticket.qrCodeUrl, '_blank');
    } else {
      alert('QR Code non disponible');
    }
  }

  getActiveTicketsCount(): number {
    return this.tickets.filter(t => t.status.toUpperCase() === 'ACTIVE' || t.status.toUpperCase() === 'VALID').length;
  }

  getUsedTicketsCount(): number {
    return this.tickets.filter(t => t.status.toUpperCase() === 'USED' || t.status.toUpperCase() === 'SCANNED').length;
  }
}
