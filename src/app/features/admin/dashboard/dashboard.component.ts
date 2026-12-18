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

  constructor(
    private apiService: ApiService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    console.log('🚀 Dashboard ngOnInit appelé');
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    console.log('📊 Début chargement dashboard...');
    this.loading = true;
    this.cdr.detectChanges(); // Force la détection
    
    let loadedCount = 0;
    const totalRequests = 3;
    
    const checkAllLoaded = () => {
      loadedCount++;
      console.log(`✓ Requête ${loadedCount}/${totalRequests} terminée`);
      if (loadedCount >= totalRequests) {
        console.log('✅ TOUTES LES REQUÊTES TERMINÉES - Loading = false');
        this.loading = false;
        this.cdr.detectChanges(); // Force la détection du changement
        console.log('🔄 Change detection forcée - loading:', this.loading);
      }
    };
    
    // Charger les événements
    console.log('📡 Appel API /events...');
    this.apiService.get<any[]>('/events').subscribe({
      next: (events) => {
        console.log(`✅ Events reçus: ${events.length} événements`);
        this.stats.totalEvents = events.length;
        this.stats.publishedEvents = events.filter(e => e.published).length;
        this.stats.draftEvents = events.filter(e => !e.published).length;
        
        // Top 5 événements populaires
        this.stats.popularEvents = events
          .sort((a, b) => (b.capacity - b.availableSeats) - (a.capacity - a.availableSeats))
          .slice(0, 5);
        
        checkAllLoaded();
      },
      error: (err) => {
        console.error('❌ Erreur chargement événements:', err);
        checkAllLoaded();
      }
    });

    // Charger les clients
    console.log('📡 Appel API /customers...');
    this.apiService.get<any[]>('/customers').subscribe({
      next: (customers) => {
        console.log(`✅ Customers reçus: ${customers.length} clients`);
        this.stats.totalCustomers = customers.length;
        checkAllLoaded();
      },
      error: (err) => {
        console.error('❌ Erreur chargement clients:', err);
        checkAllLoaded();
      }
    });

    // Charger les réservations
    console.log('📡 Appel API /bookings...');
    this.apiService.get<any[]>('/bookings').subscribe({
      next: (bookings) => {
        console.log(`✅ Bookings reçus: ${bookings.length} réservations`);
        this.stats.totalBookings = bookings.length;
        this.stats.totalRevenue = bookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
        
        // 5 dernières réservations
        this.stats.recentBookings = bookings
          .sort((a, b) => new Date(b.bookingDate).getTime() - new Date(a.bookingDate).getTime())
          .slice(0, 5);
        
        checkAllLoaded();
      },
      error: (err) => {
        console.error('❌ Erreur chargement réservations:', err);
        this.stats.recentBookings = [];
        checkAllLoaded();
      }
    });
  }

  formatPrice(price: number): string {
    return `${price.toFixed(2)} DH`;
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getBookingStatusClass(status: string): string {
    const statusMap: any = {
      'CONFIRMED': 'badge-success',
      'PENDING': 'badge-warning',
      'CANCELLED': 'badge-danger'
    };
    return statusMap[status] || 'badge-secondary';
  }

  calculateOccupancyRate(event: any): number {
    return Math.round(((event.capacity - event.availableSeats) / event.capacity) * 100);
  }
}
