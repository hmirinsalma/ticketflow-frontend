import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../../features/auth/services/auth.service';

/**
 * Guard pour protéger les routes nécessitant authentification
 */
export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const isLoggedIn = authService.isLoggedIn();
  
  // DEBUG: Afficher l'état de connexion
  console.log('[AuthGuard] Vérification:', {
    isLoggedIn,
    user: authService.getCurrentUser(),
    token: localStorage.getItem('ticketflow_token'),
    url: state.url
  });

  if (isLoggedIn) {
    return true;
  }

  // Rediriger vers login en gardant l'URL de retour
  console.warn('[AuthGuard] Redirection vers login - utilisateur non connecté');
  router.navigate(['/login'], {
    queryParams: { returnUrl: state.url }
  });
  return false;
};

/**
 * Guard pour les routes admin uniquement
 */
export const adminGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isLoggedIn() && authService.isAdmin()) {
    return true;
  }

  router.navigate(['/']);
  return false;
};

/**
 * Guard pour rediriger les utilisateurs déjà connectés
 */
export const guestGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isLoggedIn()) {
    return true;
  }

  router.navigate(['/']);
  return false;
};
