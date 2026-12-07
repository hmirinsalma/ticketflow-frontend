import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BookingService } from '../../booking/services/booking.service';
import { Booking, BookingStatus } from '../../../core/models/booking.model';
import { AuthService } from '../../../core/services/auth.service';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-my-bookings',
  standalone: true,
  imports: [CommonModule, LoadingSpinnerComponent],
  styleUrl: './my-bookings.scss',
  templateUrl: './my-bookings.html',
})
export class MyBookings implements OnInit {
  bookings: Booking[] = [];
  loading = false;
  error: string | null = null;

  constructor(
    private bookingService: BookingService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadBookings();
  }

  loadBookings(): void {
    this.loading = true;
    this.error = null;
    
    this.bookingService.getMyBookings().subscribe({
      next: (bookings) => {
        this.bookings = bookings;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement des réservations';
        this.loading = false;
        console.error('Error loading bookings:', err);
        this.cdr.detectChanges();
      }
    });
  }

  getStatusClass(status: BookingStatus): string {
    switch (status) {
      case BookingStatus.CONFIRMED:
        return 'status-confirmed';
      case BookingStatus.PENDING:
        return 'status-pending';
      case BookingStatus.CANCELLED:
        return 'status-cancelled';
      case BookingStatus.EXPIRED:
        return 'status-expired';
      default:
        return '';
    }
  }

  getStatusLabel(status: BookingStatus): string {
    switch (status) {
      case BookingStatus.CONFIRMED:
        return 'Confirmé';
      case BookingStatus.PENDING:
        return 'En attente';
      case BookingStatus.CANCELLED:
        return 'Annulé';
      case BookingStatus.EXPIRED:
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

  getConfirmedBookingsCount(): number {
    return this.bookings.filter(b => b.status === BookingStatus.CONFIRMED).length;
  }

  getPendingBookingsCount(): number {
    return this.bookings.filter(b => b.status === BookingStatus.PENDING).length;
  }
}
