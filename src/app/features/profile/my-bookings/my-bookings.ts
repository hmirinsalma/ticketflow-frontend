import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { BookingService } from '../../booking/services/booking.service';
import { PaymentService } from '../../payment/services/payment.service';
import { Booking, BookingStatus } from '../../../core/models/booking.model';
import { AuthService } from '../../../core/services/auth.service';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-my-bookings',
  standalone: true,
  imports: [CommonModule, RouterModule, LoadingSpinnerComponent],
  styleUrl: './my-bookings.scss',
  templateUrl: './my-bookings.html',
})
export class MyBookings implements OnInit {
  bookings: Booking[] = [];
  loading = false;
  error: string | null = null;
  actionId: number | null = null;

  constructor(
    private bookingService: BookingService,
    private paymentService: PaymentService,
    private authService: AuthService,
    private router: Router,
    private toast: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadBookings();
  }

  loadBookings(): void {
    const user = this.authService.getCurrentUser();
    if (!user?.id) {
      this.error = 'Veuillez vous connecter pour consulter vos réservations.';
      return;
    }

    this.loading = true;
    this.error = null;

    this.bookingService.getMyBookings(user.id).subscribe({
      next: (bookings) => {
        this.bookings = bookings || [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement des réservations.';
        this.loading = false;
        console.error('Error loading bookings:', err);
        this.cdr.detectChanges();
      }
    });
  }

  isPending(status: string): boolean {
    return status === BookingStatus.PENDING_PAYMENT;
  }

  payBooking(booking: Booking): void {
    this.router.navigate(['/payment', booking.id]);
  }

  cancelBooking(booking: Booking): void {
    if (!confirm(`Annuler la réservation #${booking.id} ? Les places seront libérées.`)) return;
    this.actionId = booking.id;
    this.bookingService.cancelBooking(booking.id).subscribe({
      next: () => {
        this.actionId = null;
        booking.status = BookingStatus.CANCELLED;
        this.toast.success(`Réservation #${booking.id} annulée`);
        this.cdr.detectChanges();
      },
      error: () => {
        this.actionId = null;
        this.toast.error('Impossible d\'annuler cette réservation');
        this.cdr.detectChanges();
      }
    });
  }

  downloadTicket(booking: Booking): void {
    this.actionId = booking.id;
    this.paymentService.downloadTicketByBooking(booking.id).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `ticket-booking-${booking.id}.html`;
        link.click();
        window.URL.revokeObjectURL(url);
        this.actionId = null;
        this.cdr.detectChanges();
      },
      error: () => {
        this.actionId = null;
        this.toast.error('Billet introuvable pour cette réservation');
        this.cdr.detectChanges();
      }
    });
  }

  getStatusClass(status: string): string {
    switch (status) {
      case BookingStatus.CONFIRMED: return 'status-confirmed';
      case BookingStatus.PENDING_PAYMENT: return 'status-pending';
      case BookingStatus.CANCELLED: return 'status-cancelled';
      case BookingStatus.EXPIRED: return 'status-expired';
      default: return '';
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case BookingStatus.CONFIRMED: return 'Confirmée';
      case BookingStatus.PENDING_PAYMENT: return 'En attente de paiement';
      case BookingStatus.CANCELLED: return 'Annulée';
      case BookingStatus.EXPIRED: return 'Expirée';
      default: return status;
    }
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

  getConfirmedBookingsCount(): number {
    return this.bookings.filter(b => b.status === BookingStatus.CONFIRMED).length;
  }

  getPendingBookingsCount(): number {
    return this.bookings.filter(b => this.isPending(b.status)).length;
  }
}
