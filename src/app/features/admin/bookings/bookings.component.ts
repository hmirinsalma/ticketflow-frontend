import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';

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

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.loadBookings();
  }

  loadBookings(): void {
    this.loading = true;
    this.apiService.get<any[]>('/bookings').subscribe({
      next: (data) => {
        this.bookings = data;
        this.applyFilters();
        this.loading = false;
      },
      error: (err) => {
        console.error('❌ Erreur chargement réservations:', err);
        this.loading = false;
        this.bookings = [];
        this.filteredBookings = [];
      }
    });
  }

  applyFilters(): void {
    let filtered = [...this.bookings];

    // Filtre par recherche
    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(b =>
        b.id?.toString().includes(query) ||
        b.customerName?.toLowerCase().includes(query)
      );
    }

    // Filtre par statut
    if (this.statusFilter !== 'all') {
      filtered = filtered.filter(b => b.status === this.statusFilter.toUpperCase());
    }

    this.filteredBookings = filtered;
  }

  onSearchChange(): void {
    this.applyFilters();
  }

  onStatusChange(): void {
    this.applyFilters();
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

  formatPrice(price: number): string {
    return `${price.toFixed(2)} DH`;
  }

  getStatusClass(status: string): string {
    const map: any = {
      'CONFIRMED': 'bg-success',
      'PENDING_PAYMENT': 'bg-warning',
      'CANCELLED': 'bg-danger'
    };
    return map[status] || 'bg-secondary';
  }

  getStatusLabel(status: string): string {
    const map: any = {
      'CONFIRMED': '✅ Confirmée',
      'PENDING_PAYMENT': '⏳ En attente de paiement',
      'CANCELLED': '❌ Annulée'
    };
    return map[status] || status;
  }
}
