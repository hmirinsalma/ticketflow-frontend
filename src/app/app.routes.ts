import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./features/home/home.module').then(m => m.HomeModule)
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/components/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./features/auth/components/register/register.component').then(m => m.RegisterComponent)
  },
  {
    path: 'events',
    loadChildren: () => import('./features/events/events.module').then(m => m.EventsModule)
  },
  {
    path: 'booking',
    loadChildren: () => import('./features/booking/booking.module').then(m => m.BookingModule),
    canActivate: [authGuard]
  },
  {
    path: 'payment',
    loadChildren: () => import('./features/payment/payment.module').then(m => m.PaymentModule),
    canActivate: [authGuard]
  },
  {
    path: 'profile',
    loadChildren: () => import('./features/profile/profile.module').then(m => m.ProfileModule),
    canActivate: [authGuard]
  },
  {
    path: 'admin/events',
    loadComponent: () => import('./features/admin/admin-events/admin-events.component').then(m => m.AdminEventsComponent),
    canActivate: [adminGuard]
  },
  {
    path: 'admin/event-form',
    loadComponent: () => import('./features/admin/event-form/event-form.component').then(m => m.EventFormComponent),
    canActivate: [adminGuard]
  },
  {
    path: 'admin/event-form/:id',
    loadComponent: () => import('./features/admin/event-form/event-form.component').then(m => m.EventFormComponent),
    canActivate: [adminGuard]
  },
  { path: '**', redirectTo: '' }
];
