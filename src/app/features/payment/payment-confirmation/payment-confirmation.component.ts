import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { PaymentService, Payment } from '../services/payment.service';
import { TicketGeneratorService, Ticket } from '../../../core/services/ticket-generator.service';
import { BookingService } from '../../booking/services/booking.service';

@Component({
  selector: 'app-payment-confirmation',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './payment-confirmation.component.html',
  styleUrls: ['./payment-confirmation.component.scss']
})
export class PaymentConfirmationComponent implements OnInit {
  payment: Payment | null = null;
  tickets: Ticket[] = [];
  loading = false;
  error: string | null = null;
  generatingTickets = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private paymentService: PaymentService,
    private ticketGeneratorService: TicketGeneratorService,
    private bookingService: BookingService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const paymentId = +this.route.snapshot.params['paymentId'];
    this.loadPayment(paymentId);
  }

  loadPayment(id: number): void {
    this.loading = true;
    this.error = null;
    this.cdr.detectChanges();
    this.paymentService.getPaymentById(id).subscribe({
      next: (payment) => { 
        this.payment = payment; 
        this.loading = false;
        this.cdr.detectChanges();
        
        // Les tickets sont émis côté serveur par payment-service uniquement après confirmation
        if (payment.status === 'COMPLETED') {
          this.loadTickets(payment.bookingId);
        }
      },
      error: (err) => { 
        this.error = 'Paiement introuvable'; 
        this.loading = false;
        this.cdr.detectChanges();
        console.error(err);
      }
    });
  }

  loadTickets(bookingId: number): void {
    this.generatingTickets = true;
    this.ticketGeneratorService.getTicketsByBookingId(bookingId).subscribe({
      next: (tickets) => {
        this.tickets = tickets || [];
        this.generatingTickets = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erreur chargement tickets:', err);
        this.generatingTickets = false;
        this.cdr.detectChanges();
      }
    });
  }

  downloadTickets(): void {
    if (this.payment) {
      this.ticketGeneratorService.downloadAllTickets(this.payment.bookingId);
    }
  }

  goToBookingSummary(): void {
    if (this.payment) this.router.navigate(['/profile/my-bookings']);
  }

  goHome(): void {
    this.router.navigate(['/']);
  }
}
