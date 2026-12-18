import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

// URLs directes pour chaque service (Gateway pas configuré)
const SERVICES = {
  events: 'http://localhost:8082/api/v1',
  customers: 'http://localhost:8081/api/v1',
  bookings: 'http://localhost:8083/api/v1'
};

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  constructor(private http: HttpClient) {}

  private getBaseUrl(path: string): string {
    if (path.startsWith('/customers')) return SERVICES.customers;
    if (path.startsWith('/bookings')) return SERVICES.bookings;
    return SERVICES.events; // Default: events
  }

  get<T>(path: string, params?: any): Observable<T> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key] !== null && params[key] !== undefined) {
          httpParams = httpParams.set(key, params[key]);
        }
      });
    }
    const baseUrl = this.getBaseUrl(path);
    // Ne pas dupliquer le path - baseUrl contient déjà /api/v1
    const url = `${baseUrl}${path}`;
    console.log('🌐 API GET:', url);
    return this.http.get<T>(url, { params: httpParams });
  }

  post<T>(path: string, body: any): Observable<T> {
    const baseUrl = this.getBaseUrl(path);
    return this.http.post<T>(`${baseUrl}${path}`, body);
  }

  put<T>(path: string, body: any): Observable<T> {
    const baseUrl = this.getBaseUrl(path);
    return this.http.put<T>(`${baseUrl}${path}`, body);
  }

  delete<T>(path: string): Observable<T> {
    const baseUrl = this.getBaseUrl(path);
    return this.http.delete<T>(`${baseUrl}${path}`);
  }
}
