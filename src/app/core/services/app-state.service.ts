import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Event } from '../models/event.model';
import { Booking } from '../models/booking.model';

export interface AppState {
  currentEvent: Event | null;
  currentBooking: Booking | null;
  cartItems: number;
  isLoading: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class AppStateService {
  private readonly STORAGE_KEY = 'ticketflow_app_state';

  private stateSubject = new BehaviorSubject<AppState>(this.loadState());
  public state$ = this.stateSubject.asObservable();

  constructor() {
    // Sauvegarder l'état à chaque changement
    this.state$.subscribe(state => this.saveState(state));
  }

  private loadState(): AppState {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Erreur chargement state:', e);
    }
    
    return {
      currentEvent: null,
      currentBooking: null,
      cartItems: 0,
      isLoading: false
    };
  }

  private saveState(state: AppState): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error('Erreur sauvegarde state:', e);
    }
  }

  /**
   * Obtenir l'état actuel
   */
  getState(): AppState {
    return this.stateSubject.value;
  }

  /**
   * Mettre à jour l'événement courant
   */
  setCurrentEvent(event: Event | null): void {
    this.stateSubject.next({
      ...this.stateSubject.value,
      currentEvent: event
    });
  }

  /**
   * Mettre à jour la réservation courante
   */
  setCurrentBooking(booking: Booking | null): void {
    this.stateSubject.next({
      ...this.stateSubject.value,
      currentBooking: booking
    });
  }

  /**
   * Mettre à jour le nombre d'items dans le panier
   */
  setCartItems(count: number): void {
    this.stateSubject.next({
      ...this.stateSubject.value,
      cartItems: count
    });
  }

  /**
   * Mettre à jour l'état de chargement global
   */
  setLoading(isLoading: boolean): void {
    this.stateSubject.next({
      ...this.stateSubject.value,
      isLoading
    });
  }

  /**
   * Réinitialiser l'état
   */
  resetState(): void {
    this.stateSubject.next({
      currentEvent: null,
      currentBooking: null,
      cartItems: 0,
      isLoading: false
    });
    localStorage.removeItem(this.STORAGE_KEY);
  }

  /**
   * Observer l'événement courant
   */
  getCurrentEvent$(): Observable<Event | null> {
    return new Observable(observer => {
      this.state$.subscribe(state => observer.next(state.currentEvent));
    });
  }

  /**
   * Observer la réservation courante
   */
  getCurrentBooking$(): Observable<Booking | null> {
    return new Observable(observer => {
      this.state$.subscribe(state => observer.next(state.currentBooking));
    });
  }

  /**
   * Observer le panier
   */
  getCartItems$(): Observable<number> {
    return new Observable(observer => {
      this.state$.subscribe(state => observer.next(state.cartItems));
    });
  }
}
