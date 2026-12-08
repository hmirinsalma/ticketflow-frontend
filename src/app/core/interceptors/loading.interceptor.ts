import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { LoadingService } from '../services/loading.service';

@Injectable()
export class LoadingInterceptor implements HttpInterceptor {
  private activeRequests = 0;

  constructor(private loadingService: LoadingService) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Ne pas afficher le loading pour certaines requêtes (optionnel)
    if (request.headers.has('X-Skip-Loading')) {
      return next.handle(request);
    }

    if (this.activeRequests === 0) {
      this.loadingService.show();
    }

    this.activeRequests++;

    return next.handle(request).pipe(
      finalize(() => {
        this.activeRequests--;
        if (this.activeRequests === 0) {
          this.loadingService.hide();
        }
      })
    );
  }
}

// Export fonctionnel pour Angular standalone
export const loadingInterceptor = (req: HttpRequest<unknown>, next: any) => {
  const loadingService = new LoadingService();
  const interceptor = new LoadingInterceptor(loadingService);
  
  return interceptor.intercept(req, {
    handle: (request: HttpRequest<unknown>) => next(request)
  });
};
