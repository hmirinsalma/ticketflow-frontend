import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ProfilePage } from './profile-page/profile-page';
import { MyBookings } from './my-bookings/my-bookings';
import { MyTickets } from './my-tickets/my-tickets';

const routes: Routes = [
  { path: '', component: ProfilePage },
  { path: 'my-bookings', component: MyBookings },
  { path: 'my-tickets', component: MyTickets }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ProfileRoutingModule {}
