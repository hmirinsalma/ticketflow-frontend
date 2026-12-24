import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';

interface DashboardStats {
  totalEvents: number;
  publishedEvents: number;
  draftEvents: number;
  totalCustomers: number;
  totalBookings: number;
  totalRevenue: number;
  recentBookings: any[];
  popularEvents: any[];
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  stats: DashboardStats = {
    totalEvents: 0,
    publishedEvents: 0,
    draftEvents: 0,
    totalCustomers: 0,
    totalBookings: 0,
    totalRevenue: 0,
    recentBookings: [],
    popularEvents: []
  };

  loading = true;
  error = '';
  lastUpdated = new Date();

  constructor(
    private apiService: ApiService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.loading = true;
    this.error = '';

    let loadedCount = 0;
    const totalRequests = 3;

    const checkAllLoaded = () => {
      loadedCount++;
      if (loadedCount >= totalRequests) {
        this.lastUpdated = new Date();
        this.loading = false;
        this.cdr.detectChanges();
      }
    };

    this.apiService.get<any[]>('/events/all').subscribe({
      next: (events) => {
        const list = Array.isArray(events) ? events : [];
        this.stats.totalEvents = list.length;
        this.stats.publishedEvents = list.filter(e => e.published).length;
        this.stats.draftEvents = list.filter(e => !e.published).length;
        this.stats.popularEvents = [...list]
          .sort((a, b) => (b.capacity - b.availableSeats) - (a.capacity - a.availableSeats))
          .slice(0, 5);
        checkAllLoaded();
      },
      error: (err) => {
        console.error('Erreur chargement événements:', err);
        checkAllLoaded();
      }
    });

    this.apiService.get<any[]>('/customers').subscribe({
      next: (customers) => {
        this.stats.totalCustomers = Array.isArray(customers) ? customers.length : 0;
        checkAllLoaded();
      },
      error: (err) => {
        console.error('Erreur chargement clients:', err);
        checkAllLoaded();
      }
    });

    this.apiService.get<any[]>('/bookings').subscribe({
      next: (bookings) => {
        const list = Array.isArray(bookings) ? bookings : [];
        this.stats.totalBookings = list.length;
        this.stats.totalRevenue = list
          .filter(b => b.status === 'CONFIRMED')
          .reduce((sum, b) => sum + (Number(b.totalPrice ?? b.totalAmount) || 0), 0);
        this.stats.recentBookings = [...list]
          .sort((a, b) => new Date(b.createdAt || b.bookingDate || 0).getTime() - new Date(a.createdAt || a.bookingDate || 0).getTime())
          .slice(0, 5);
        checkAllLoaded();
      },
      error: (err) => {
        console.error('Erreur chargement réservations:', err);
        this.stats.recentBookings = [];
        checkAllLoaded();
      }
    });
  }

  formatPrice(price: number): string {
    return `${(Number(price) || 0).toFixed(2)} MAD`;
  }

  formatDate(date: string): string {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getBookingStatusClass(status: string): string {
    const statusMap: Record<string, string> = {
      CONFIRMED: 'badge-success',
      PENDING_PAYMENT: 'badge-warning',
      PENDING: 'badge-warning',
      CANCELLED: 'badge-danger',
      EXPIRED: 'badge-secondary'
    };
    return statusMap[status] || 'badge-secondary';
  }

  calculateOccupancyRate(event: any): number {
    if (!event?.capacity) return 0;
    return Math.round(((event.capacity - event.availableSeats) / event.capacity) * 100);
  }
}
