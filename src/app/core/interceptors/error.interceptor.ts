import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, EMPTY } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ToastService } from '../services/toast.service';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  constructor(private toastService: ToastService) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        // Ne pas traiter les erreurs d'authentification (login/register)
        // Le composant les gère lui-même - retourner l'erreur silencieusement
        if (request.url.includes('/auth/login') || request.url.includes('/auth/register')) {
          // Passer l'erreur sans aucun log ni toast
          return throwError(() => error);
        }

        let errorMessage = 'Une erreur est survenue';

        if (error.error instanceof ErrorEvent) {
          // Erreur côté client
          errorMessage = `Erreur: ${error.error.message}`;
        } else {
          // Erreur côté serveur
          switch (error.status) {
            case 0:
              errorMessage = 'Impossible de se connecter au serveur. Vérifiez votre connexion internet.';
              break;
            case 400:
              errorMessage = error.error?.message || 'Requête invalide';
              break;
            case 401:
              errorMessage = 'Non autorisé. Veuillez vous connecter.';
              break;
            case 403:
              errorMessage = 'Accès refusé. Vous n\'avez pas les permissions nécessaires.';
              break;
            case 404:
              errorMessage = 'Ressource non trouvée';
              break;
            case 409:
              errorMessage = error.error?.message || 'Conflit de données';
              break;
            case 500:
              errorMessage = 'Erreur serveur. Veuillez réessayer plus tard.';
              break;
            case 503:
              errorMessage = 'Service temporairement indisponible';
              break;
            default:
              errorMessage = error.error?.message || `Erreur ${error.status}: ${error.statusText}`;
          }
        }

        // Afficher le toast d'erreur
        this.toastService.error(errorMessage);

        // Logger l'erreur dans la console en développement
        console.error('HTTP Error:', {
          status: error.status,
          statusText: error.statusText,
          url: error.url,
          message: errorMessage,
          error: error.error
        });

        return throwError(() => error);
      })
    );
  }
}

// Export fonctionnel pour Angular standalone
export const errorInterceptor = (req: HttpRequest<unknown>, next: any) => {
  const toastService = new ToastService();
  const interceptor = new ErrorInterceptor(toastService);
  
  return interceptor.intercept(req, {
    handle: (request: HttpRequest<unknown>) => next(request)
  });
};
