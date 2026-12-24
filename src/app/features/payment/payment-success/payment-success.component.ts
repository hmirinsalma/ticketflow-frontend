import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { PaymentService } from '../services/payment.service';
import { BookingService } from '../../booking/services/booking.service';
import { Booking } from '../../../core/models/booking.model';

@Component({
  selector: 'app-payment-success',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="container mt-5">
      <div class="row justify-content-center">
        <div class="col-md-8">
          <div class="card border-0 shadow-lg">
            <div class="card-body text-center p-5">
              <div class="success-icon mb-4">
                <i class="bi bi-check-circle-fill text-success" style="font-size: 5rem;"></i>
              </div>
              
              <h1 class="text-success mb-3">Paiement réussi !</h1>
              <p class="lead text-muted mb-4">
                Votre réservation a été confirmée avec succès.
              </p>

              <div class="booking-info bg-light rounded p-4 mb-4" *ngIf="booking">
                <h5 class="mb-3">📋 Détails de la réservation</h5>
                <div class="row text-start">
                  <div class="col-6">
                    <strong>N° de réservation :</strong>
                  </div>
                  <div class="col-6">
                    #{{ booking.id }}
                  </div>
                  <div class="col-6 mt-2">
                    <strong>Nombre de places :</strong>
                  </div>
                  <div class="col-6 mt-2">
                    {{ booking.quantity }}
                  </div>
                  <div class="col-6 mt-2">
                    <strong>Montant payé :</strong>
                  </div>
                  <div class="col-6 mt-2">
                    {{ booking.totalPrice }} MAD
                  </div>
                  <div class="col-6 mt-2">
                    <strong>Statut :</strong>
                  </div>
                  <div class="col-6 mt-2">
                    <span class="badge bg-success">{{ booking.status }}</span>
                  </div>
                </div>
              </div>

              <div class="d-grid gap-3">
                <button class="btn btn-primary btn-lg" (click)="downloadTicket()" [disabled]="downloading">
                  <i class="bi bi-download me-2"></i>
                  {{ downloading ? 'Téléchargement...' : 'Télécharger mon billet' }}
                </button>
                <a routerLink="/" class="btn btn-outline-secondary">
                  <i class="bi bi-house me-2"></i>
                  Retour à l'accueil
                </a>
              </div>

              <div class="alert alert-info mt-4" role="alert">
                <i class="bi bi-info-circle me-2"></i>
                Un email de confirmation a été envoyé à votre adresse.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .success-icon {
      animation: scaleIn 0.5s ease-out;
    }

    @keyframes scaleIn {
      0% {
        transform: scale(0);
        opacity: 0;
      }
      50% {
        transform: scale(1.1);
      }
      100% {
        transform: scale(1);
        opacity: 1;
      }
    }

    .card {
      border-radius: 20px;
      animation: slideUp 0.5s ease-out;
    }

    @keyframes slideUp {
      from {
        transform: translateY(30px);
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }
  `]
})
export class PaymentSuccessComponent implements OnInit {
  bookingId!: number;
  booking: Booking | null = null;
  downloading = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private paymentService: PaymentService,
    private bookingService: BookingService,
    private cdr: ChangeDetectorRef
  ) {}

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
        console.error('Erreur chargement réservation:', err);
      }
    });
  }

  downloadTicket(): void {
    this.downloading = true;

    this.paymentService.downloadTicketByBooking(this.bookingId).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `ticket-booking-${this.bookingId}.html`;
        link.click();
        window.URL.revokeObjectURL(url);
        this.downloading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erreur téléchargement ticket:', err);
        alert('Billet en cours de génération ou introuvable. Retrouvez-le dans "Mes Billets".');
        this.downloading = false;
        this.cdr.detectChanges();
      }
    });
  }
}
