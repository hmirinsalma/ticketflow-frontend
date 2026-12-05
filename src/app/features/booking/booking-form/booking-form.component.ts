import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { BookingService, CreateBookingRequest } from '../services/booking.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-booking-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './booking-form.component.html',
  styleUrls: ['./booking-form.component.scss']
})
export class BookingFormComponent implements OnInit {
  bookingForm: FormGroup;
  eventId!: number;
  loading = false;
  error: string | null = null;
  event: any = null;
  eventPrice = 0;
  maxTickets = 10;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private bookingService: BookingService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {
    this.bookingForm = this.fb.group({
      numberOfTickets: [1, [Validators.required, Validators.min(1), Validators.max(10)]]
    });
  }

  ngOnInit(): void {
    this.eventId = +this.route.snapshot.params['eventId'];
    this.eventPrice = 150;
    this.maxTickets = 10;
  }

  get totalAmount(): number {
    return this.bookingForm.value.numberOfTickets * this.eventPrice;
  }

  onSubmit(): void {
    if (this.bookingForm.invalid) return;

    this.loading = true;
    this.error = null;

    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) {
      this.router.navigate(['/login']);
      return;
    }

    const request: CreateBookingRequest = {
      eventId: this.eventId,
      customerId: currentUser.id,
      numberOfTickets: this.bookingForm.value.numberOfTickets,
      totalAmount: this.totalAmount
    };

    this.bookingService.createBooking(request).subscribe({
      next: (booking) => {
        this.loading = false;
        this.cdr.detectChanges();
        this.router.navigate(['/payment', booking.id]);
      },
      error: (err) => {
        this.error = 'Erreur lors de la création de la réservation';
        this.loading = false;
        this.cdr.detectChanges();
        console.error(err);
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/events', this.eventId]);
  }
}
