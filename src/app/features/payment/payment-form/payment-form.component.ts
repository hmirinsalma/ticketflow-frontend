import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PaymentService, CreatePaymentRequest } from '../services/payment.service';
import { BookingService } from '../../booking/services/booking.service';
import { Booking } from '../../../core/models/booking.model';
import { FormValidationService } from '../../../core/services/form-validation.service';

@Component({
  selector: 'app-payment-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './payment-form.component.html',
  styleUrls: ['./payment-form.component.scss']
})
export class PaymentFormComponent implements OnInit {
  paymentForm: FormGroup;
  booking: Booking | null = null;
  bookingId!: number;
  loading = false;
  error: string | null = null;
  paymentMethods = [
    { value: 'CREDIT_CARD', label: 'Carte bancaire' },
    { value: 'DEBIT_CARD', label: 'Carte de débit' }
  ];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private paymentService: PaymentService,
    private bookingService: BookingService,
    private cdr: ChangeDetectorRef
  ) {
    this.paymentForm = this.fb.group({
      paymentMethod: ['CREDIT_CARD', Validators.required],
      cardNumber: ['', [
        Validators.required, 
        FormValidationService.cardNumberValidator()
      ]],
      cardHolderName: ['', [
        Validators.required, 
        Validators.minLength(3),
        Validators.pattern(/^[a-zA-Z\s]+$/)
      ]],
      expiryDate: ['', [
        Validators.required, 
        FormValidationService.expiryDateValidator()
      ]],
      cvv: ['', [
        Validators.required, 
        Validators.pattern(/^\d{3,4}$/)
      ]]
    });
  }

  ngOnInit(): void {
    this.bookingId = +this.route.snapshot.params['bookingId'];
    this.loadBooking();
  }

  loadBooking(): void {
    this.bookingService.getBookingById(this.bookingId).subscribe({
      next: (booking) => { 
        this.booking = booking; 
        this.cdr.detectChanges();
      },
      error: (err) => { 
        this.error = 'Réservation introuvable'; 
        console.error(err);
        this.cdr.detectChanges();
      }
    });
  }

  onSubmit(): void {
    if (this.paymentForm.invalid || !this.booking) return;

    this.loading = true;
    this.error = null;

    const request: CreatePaymentRequest = {
      bookingId: this.bookingId,
      amount: this.booking.totalPrice || 0,
      currency: 'MAD',
      method: this.paymentForm.value.paymentMethod
    };

    this.paymentService.createPayment(request).subscribe({
      next: (payment) => {
        console.log('💳 Paiement créé:', payment);
        // Compléter automatiquement le paiement (simulation)
        this.paymentService.completePayment(payment.id).subscribe({
          next: (completedPayment) => {
            console.log('✅ Paiement complété:', completedPayment);
            this.loading = false;
            this.cdr.detectChanges();
            // Rediriger vers la page de confirmation avec téléchargement de ticket
            this.router.navigate(['/payment/success', this.bookingId]);
          },
          error: (err) => {
            console.error('❌ Erreur completion paiement:', err);
            this.error = 'Erreur lors de la finalisation du paiement.';
            this.loading = false;
            this.cdr.detectChanges();
          }
        });
      },
      error: (err) => {
        this.error = 'Erreur lors du paiement. Veuillez réessayer.';
        this.loading = false;
        this.cdr.detectChanges();
        console.error(err);
      }
    });
  }

  formatCardNumber(event: any): void {
    let value = event.target.value.replace(/\s/g, '');
    if (value.length > 16) value = value.slice(0, 16);
    this.paymentForm.patchValue({ cardNumber: value });
  }

  formatExpiryDate(event: any): void {
    let value = event.target.value.replace(/\D/g, '');
    if (value.length >= 2) value = value.slice(0, 2) + '/' + value.slice(2, 4);
    this.paymentForm.patchValue({ expiryDate: value });
  }

  getErrorMessage(fieldName: string): string {
    const control = this.paymentForm.get(fieldName);
    if (!control) return '';
    return FormValidationService.getErrorMessage(control, fieldName);
  }
}
