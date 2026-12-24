import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TicketService, Ticket } from '../../tickets/services/ticket.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-my-tickets',
  standalone: true,
  imports: [CommonModule, RouterModule, LoadingSpinnerComponent],
  styleUrl: './my-tickets.scss',
  templateUrl: './my-tickets.html',
})
export class MyTickets implements OnInit {
  tickets: Ticket[] = [];
  loading = false;
  error: string | null = null;
  customerId = 0;

  constructor(
    private ticketService: TicketService,
    private authService: AuthService,
    private toast: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    if (user?.id) {
      this.customerId = user.id;
    }
    this.loadTickets();
  }

  loadTickets(): void {
    if (!this.customerId) {
      this.error = 'Veuillez vous connecter pour consulter vos billets.';
      return;
    }

    this.loading = true;
    this.error = null;

    this.ticketService.getTicketsByCustomerId(this.customerId).subscribe({
      next: (tickets) => {
        this.tickets = tickets || [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement des billets.';
        this.loading = false;
        console.error('Error loading tickets:', err);
        this.cdr.detectChanges();
      }
    });
  }

  getStatusClass(status: string): string {
    switch ((status || '').toUpperCase()) {
      case 'ACTIVE':
      case 'VALID': return 'status-active';
      case 'USED':
      case 'SCANNED': return 'status-used';
      case 'CANCELLED': return 'status-cancelled';
      case 'EXPIRED': return 'status-expired';
      default: return 'status-default';
    }
  }

  getStatusLabel(status: string): string {
    switch ((status || '').toUpperCase()) {
      case 'ACTIVE':
      case 'VALID': return 'Actif';
      case 'USED':
      case 'SCANNED': return 'Utilisé';
      case 'CANCELLED': return 'Annulé';
      case 'EXPIRED': return 'Expiré';
      default: return status;
    }
  }

  formatDate(date?: string): string {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  downloadTicket(ticket: Ticket): void {
    this.ticketService.downloadTicketByCode(ticket.ticketCode).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `ticket-${ticket.ticketCode}.html`;
        link.click();
        window.URL.revokeObjectURL(url);
        this.toast.success(`Billet ${ticket.ticketCode} téléchargé`);
      },
      error: () => {
        this.toast.error('Impossible de télécharger ce billet.');
      }
    });
  }

  copyCode(ticket: Ticket): void {
    navigator.clipboard?.writeText(ticket.ticketCode).then(
      () => this.toast.success(`Code ${ticket.ticketCode} copié`),
      () => this.toast.info(`Code du billet : ${ticket.ticketCode}`)
    );
  }

  getActiveTicketsCount(): number {
    return this.tickets.filter(t => ['ACTIVE', 'VALID'].includes((t.status || '').toUpperCase())).length;
  }

  getUsedTicketsCount(): number {
    return this.tickets.filter(t => ['USED', 'SCANNED'].includes((t.status || '').toUpperCase())).length;
  }
}
