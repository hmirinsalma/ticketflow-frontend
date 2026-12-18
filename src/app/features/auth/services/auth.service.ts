import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { environment } from '../../../../environments/environment';

export interface AuthResponse {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: string;
  token: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = `${environment.apiUrl}/auth`;
  private currentUserSubject = new BehaviorSubject<AuthResponse | null>(this.getUserFromStorage());
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) {}

  register(firstName: string, lastName: string, email: string, phone: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`http://localhost:8081/api/v1/auth/register`, {
      firstName, lastName, email, phone, password
    }).pipe(
      tap(response => {
        this.setUser(response);
      })
    );
  }

  login(email: string, password: string): Observable<any> {
    return this.http.post<any>(`http://localhost:8081/api/v1/auth/login`, {
      email, password
    }).pipe(
      tap(response => {
        // Sauvegarder l'utilisateur uniquement si success !== false
        if (response.success !== false && response.token) {
          this.setUser(response);
        }
      })
    );
  }

  logout(): void {
    localStorage.removeItem('ticketflow_user');
    localStorage.removeItem('ticketflow_token'); // Supprimer aussi le token
    this.currentUserSubject.next(null);
  }

  getCurrentUser(): AuthResponse | null {
    // TOUJOURS lire depuis localStorage pour éviter les problèmes de cache
    const user = this.getUserFromStorage();
    if (user) {
      // Mettre à jour le subject si nécessaire
      if (this.currentUserSubject.value?.id !== user.id) {
        this.currentUserSubject.next(user);
      }
    }
    return user;
  }

  isLoggedIn(): boolean {
    // Vérifier directement dans localStorage
    const user = localStorage.getItem('ticketflow_user');
    const token = localStorage.getItem('ticketflow_token');
    return !!(user && token);
  }

  isAdmin(): boolean {
    const user = this.getCurrentUser();
    return user?.role === 'ADMIN';
  }

  hasRole(role: string): boolean {
    const user = this.getCurrentUser();
    return user?.role === role;
  }

  getToken(): string | null {
    return this.getCurrentUser()?.token || null;
  }

  private setUser(user: AuthResponse): void {
    localStorage.setItem('ticketflow_user', JSON.stringify(user));
    localStorage.setItem('ticketflow_token', user.token); // Sauvegarder aussi le token
    this.currentUserSubject.next(user);
  }

  private getUserFromStorage(): AuthResponse | null {
    const user = localStorage.getItem('ticketflow_user');
    return user ? JSON.parse(user) : null;
  }
}
