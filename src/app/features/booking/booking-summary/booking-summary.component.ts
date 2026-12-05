import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { BookingService } from '../services/booking.service';
import { Booking } from '../../../core/models/booking.model';

@Component({
  selector: 'app-booking-summary',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './booking-summary.component.html',
  styleUrls: ['./booking-summary.component.scss']
})
export class BookingSummaryComponent implements OnInit {
  booking: Booking | null = null;
  loading = false;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private bookingService: BookingService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const bookingId = +this.route.snapshot.params['bookingId'];
    this.loadBooking(bookingId);
  }

  loadBooking(id: number): void {
    this.loading = true;
    this.error = null;
    this.cdr.detectChanges();
    this.bookingService.getBookingById(id).subscribe({
      next: (booking) => {
        this.booking = booking;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = 'Réservation introuvable';
        this.loading = false;
        this.cdr.detectChanges();
        console.error(err);
      }
    });
  }

  goToMyBookings(): void {
    this.router.navigate(['/profile/my-bookings']);
  }

  goHome(): void {
    this.router.navigate(['/']);
  }
}
