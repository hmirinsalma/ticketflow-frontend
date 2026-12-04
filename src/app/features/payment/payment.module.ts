import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { PaymentRoutingModule } from './payment-routing.module';
import { PaymentFormComponent } from './payment-form/payment-form.component';
import { PaymentConfirmationComponent } from './payment-confirmation/payment-confirmation.component';

@NgModule({
  declarations: [
    PaymentFormComponent,
    PaymentConfirmationComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgbModule,
    PaymentRoutingModule
  ]
})
export class PaymentModule { }
