import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { PaymentService, Payment } from '../services/payment.service';

@Component({
  selector: 'app-payment-confirmation',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './payment-confirmation.component.html',
  styleUrls: ['./payment-confirmation.component.scss']
})
export class PaymentConfirmationComponent implements OnInit {
  payment: Payment | null = null;
  loading = false;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private paymentService: PaymentService,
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
      },
      error: (err) => { 
        this.error = 'Paiement introuvable'; 
        this.loading = false;
        this.cdr.detectChanges();
        console.error(err);
      }
    });
  }

  goToBookingSummary(): void {
    if (this.payment) this.router.navigate(['/profile/my-bookings']);
  }

  downloadTickets(): void {
    alert('Simulation: Vos tickets seraient téléchargés en PDF. Fonctionnalité disponible prochainement !');
  }

  goHome(): void {
    this.router.navigate(['/']);
  }
}
