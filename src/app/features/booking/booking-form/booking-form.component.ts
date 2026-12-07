import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { BookingService, CreateBookingRequest } from '../services/booking.service';
import { EventService } from '../../events/services/event.service';
import { AuthService } from '../../../core/services/auth.service';
import { Event } from '../../../core/models/event.model';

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
  event: Event | null = null;
  eventPrice = 0;
  maxTickets = 10;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private bookingService: BookingService,
    private eventService: EventService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {
    this.bookingForm = this.fb.group({
      numberOfTickets: [1, [Validators.required, Validators.min(1), Validators.max(10)]]
    });
  }

  ngOnInit(): void {
    this.eventId = +this.route.snapshot.params['eventId'];
    this.loadEvent();
  }

  loadEvent(): void {
    this.loading = true;
    this.eventService.getEventById(this.eventId).subscribe({
      next: (event) => {
        this.event = event;
        this.eventPrice = event.price;
        this.maxTickets = Math.min(10, event.availableSeats);
        this.bookingForm.patchValue({
          numberOfTickets: 1
        });
        this.bookingForm.get('numberOfTickets')?.setValidators([
          Validators.required, 
          Validators.min(1), 
          Validators.max(this.maxTickets)
        ]);
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = 'Événement introuvable';
        this.loading = false;
        this.cdr.detectChanges();
        console.error(err);
      }
    });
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
      customerId: currentUser.id,
      eventId: this.eventId,
      quantity: this.bookingForm.value.numberOfTickets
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
