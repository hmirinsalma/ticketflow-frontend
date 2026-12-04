import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { BookingRoutingModule } from './booking-routing.module';
import { BookingFormComponent } from './booking-form/booking-form.component';
import { BookingSummaryComponent } from './booking-summary/booking-summary.component';

@NgModule({
  declarations: [
    BookingFormComponent,
    BookingSummaryComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgbModule,
    BookingRoutingModule
  ]
})
export class BookingModule { }
