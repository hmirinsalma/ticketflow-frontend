import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-bookings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './bookings.component.html',
  styleUrls: ['./bookings.component.scss']
})
export class BookingsComponent implements OnInit {
  bookings: any[] = [];
  filteredBookings: any[] = [];
  searchQuery = '';
  statusFilter = 'all';
  loading = true;
  error = '';

  constructor(
    private apiService: ApiService,
    private toast: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadBookings();
  }

  loadBookings(): void {
    this.loading = true;
    this.error = '';
    this.apiService.get<any[]>('/bookings').subscribe({
      next: (data) => {
        this.bookings = Array.isArray(data) ? data : [];
        this.applyFilters();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erreur chargement réservations:', err);
        this.error = 'Impossible de charger les réservations.';
        this.loading = false;
        this.bookings = [];
        this.filteredBookings = [];
        this.cdr.detectChanges();
      }
    });
  }

  applyFilters(): void {
    let filtered = [...this.bookings];
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(b =>
        b.id?.toString().includes(query) ||
        b.customerId?.toString().includes(query) ||
        b.eventId?.toString().includes(query) ||
        b.customerName?.toLowerCase().includes(query)
      );
    }
    if (this.statusFilter !== 'all') {
      const filter = this.statusFilter.toUpperCase();
      filtered = filtered.filter(b =>
        filter === 'PENDING'
          ? (b.status === 'PENDING' || b.status === 'PENDING_PAYMENT')
          : b.status === filter
      );
    }
    this.filteredBookings = filtered;
  }

  cancelBooking(booking: any): void {
    if (!confirm(`Annuler la réservation #${booking.id} et restituer les places ?`)) return;
    this.apiService.post(`/bookings/${booking.id}/cancel`, {}).subscribe({
      next: () => {
        booking.status = 'CANCELLED';
        this.toast.success(`Réservation #${booking.id} annulée`);
        this.applyFilters();
        this.cdr.detectChanges();
      },
      error: () => this.toast.error('Impossible d\'annuler la réservation')
    });
  }

  onSearchChange(): void { this.applyFilters(); }
  onStatusChange(): void { this.applyFilters(); }

  formatDate(date: string): string {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('fr-FR', {
      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  }

  formatPrice(price: number): string {
    return `${(Number(price) || 0).toFixed(2)} MAD`;
  }

  getStatusClass(status: string): string {
    const map: Record<string, string> = {
      CONFIRMED: 'bg-success',
      PENDING_PAYMENT: 'bg-warning text-dark',
      PENDING: 'bg-warning text-dark',
      CANCELLED: 'bg-danger',
      EXPIRED: 'bg-secondary'
    };
    return map[status] || 'bg-secondary';
  }

  getStatusLabel(status: string): string {
    const map: Record<string, string> = {
      CONFIRMED: 'Confirmée',
      PENDING_PAYMENT: 'En attente de paiement',
      PENDING: 'En attente',
      CANCELLED: 'Annulée',
      EXPIRED: 'Expirée'
    };
    return map[status] || status;
  }
}
