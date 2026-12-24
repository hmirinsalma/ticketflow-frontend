import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PaymentService, CreatePaymentRequest } from '../services/payment.service';
import { BookingService } from '../../booking/services/booking.service';
import { Booking } from '../../../core/models/booking.model';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-payment-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './payment-form.component.html',
  styleUrls: ['./payment-form.component.scss']
})
export class PaymentFormComponent implements OnInit {
  paymentForm: FormGroup;
  booking: Booking | null = null;
  bookingId!: number;
  loading = false;
  error: string | null = null;
  info: string | null = null;

  paymentMethods = [
    { value: 'CREDIT_CARD', label: 'Carte bancaire (simulée)' },
    { value: 'DEBIT_CARD', label: 'Carte de débit (simulée)' },
    { value: 'WALLET', label: 'Portefeuille numérique (simulé)' }
  ];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private paymentService: PaymentService,
    private bookingService: BookingService,
    private toast: ToastService,
    private cdr: ChangeDetectorRef
  ) {
    this.paymentForm = this.fb.group({
      paymentMethod: ['CREDIT_CARD', Validators.required]
    });
  }

  ngOnInit(): void {
    this.bookingId = +this.route.snapshot.params['bookingId'];
    this.loadBooking();
  }

  loadBooking(): void {
    this.loading = true;
    this.bookingService.getBookingById(this.bookingId).subscribe({
      next: (booking) => {
        this.booking = booking;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = 'Réservation introuvable.';
        this.loading = false;
        console.error(err);
        this.cdr.detectChanges();
      }
    });
  }

  simulateOutcome(outcome: 'SUCCESS' | 'FAILED' | 'CANCELLED'): void {
    if (!this.booking) return;

    this.loading = true;
    this.error = null;
    this.info = null;

    const request: CreatePaymentRequest = {
      bookingId: this.bookingId,
      amount: this.booking.totalPrice || 0,
      currency: 'MAD',
      method: this.paymentForm.value.paymentMethod
    };

    this.paymentService.createPayment(request).subscribe({
      next: (payment) => {
        this.paymentService.simulatePayment(payment.id, outcome).subscribe({
          next: () => {
            this.loading = false;
            if (outcome === 'SUCCESS') {
              this.toast.success('Paiement confirmé ! Vos billets sont prêts.');
              this.router.navigate(['/payment/success', this.bookingId]);
            } else if (outcome === 'FAILED') {
              this.error = 'Paiement refusé (scénario simulé). Vous pouvez réessayer.';
            } else {
              this.info = 'Paiement annulé (scénario simulé). Votre réservation reste en attente jusqu\'à expiration.';
            }
            this.cdr.detectChanges();
          },
          error: (err) => {
            this.loading = false;
            this.error = err?.error?.message || 'Erreur lors de la simulation du paiement.';
            this.cdr.detectChanges();
          }
        });
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.message || 'Impossible d\'initier le paiement. Vérifiez que le service de paiement est démarré.';
        this.cdr.detectChanges();
      }
    });
  }
}
