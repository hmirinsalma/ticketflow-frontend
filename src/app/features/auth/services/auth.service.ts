import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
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

export interface ProfileData {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: string;
  createdAt?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly apiUrl = `${environment.apiUrl}/auth`;
  private readonly USER_KEY = 'ticketflow_user';
  private readonly TOKEN_KEY = 'ticketflow_token';

  private currentUserSubject = new BehaviorSubject<AuthResponse | null>(this.getUserFromStorage());
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {}

  register(firstName: string, lastName: string, email: string, phone: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, {
      firstName, lastName, email, phone, password
    }).pipe(
      tap(response => {
        if (response?.token) {
          this.setUser(response);
        }
      })
    );
  }

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, {
      email, password
    }).pipe(
      tap(response => {
        if (response?.token) {
          this.setUser(response);
        }
      })
    );
  }

  getProfile(id: number): Observable<ProfileData> {
    return this.http.get<ProfileData>(`${this.apiUrl}/profile/${id}`);
  }

  updateProfile(id: number, payload: { firstName: string; lastName: string; phone: string }): Observable<ProfileData> {
    return this.http.put<ProfileData>(`${this.apiUrl}/profile/${id}`, payload).pipe(
      tap(updated => {
        const current = this.getUserFromStorage();
        if (current) {
          this.setUser({
            ...current,
            firstName: updated.firstName,
            lastName: updated.lastName,
            phone: updated.phone
          });
        }
      })
    );
  }

  logout(): void {
    localStorage.removeItem(this.USER_KEY);
    localStorage.removeItem(this.TOKEN_KEY);
    this.currentUserSubject.next(null);
  }

  getCurrentUser(): AuthResponse | null {
    const user = this.getUserFromStorage();
    if (user && this.currentUserSubject.value?.id !== user.id) {
      this.currentUserSubject.next(user);
    }
    return user;
  }

  isLoggedIn(): boolean {
    return !!(localStorage.getItem(this.USER_KEY) && localStorage.getItem(this.TOKEN_KEY));
  }

  isAuthenticated(): boolean {
    return this.isLoggedIn();
  }

  isAdmin(): boolean {
    return this.hasRole('ADMIN');
  }

  hasRole(role: string): boolean {
    return this.getCurrentUser()?.role === role;
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY) || this.getCurrentUser()?.token || null;
  }

  private setUser(user: AuthResponse): void {
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
    localStorage.setItem(this.TOKEN_KEY, user.token);
    this.currentUserSubject.next(user);
  }

  private getUserFromStorage(): AuthResponse | null {
    try {
      const raw = localStorage.getItem(this.USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
}
