import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Event } from '../models/event.model';

@Injectable({
  providedIn: 'root'
})
export class FavoritesService {
  private readonly STORAGE_KEY = 'ticketflow_favorites';
  private favoritesSubject = new BehaviorSubject<number[]>(this.loadFavorites());
  public favorites$ = this.favoritesSubject.asObservable();

  constructor() {}

  /**
   * Charger les favoris depuis localStorage
   */
  private loadFavorites(): number[] {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error('Erreur chargement favoris:', e);
      return [];
    }
  }

  /**
   * Sauvegarder les favoris dans localStorage
   */
  private saveFavorites(favorites: number[]): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(favorites));
      this.favoritesSubject.next(favorites);
    } catch (e) {
      console.error('Erreur sauvegarde favoris:', e);
    }
  }

  /**
   * Obtenir tous les favoris
   */
  getFavorites(): number[] {
    return this.favoritesSubject.value;
  }

  /**
   * Vérifier si un événement est en favori
   */
  isFavorite(eventId: number): boolean {
    return this.favoritesSubject.value.includes(eventId);
  }

  /**
   * Ajouter un événement aux favoris
   */
  addFavorite(eventId: number): void {
    const favorites = this.getFavorites();
    if (!favorites.includes(eventId)) {
      favorites.push(eventId);
      this.saveFavorites(favorites);
    }
  }

  /**
   * Retirer un événement des favoris
   */
  removeFavorite(eventId: number): void {
    const favorites = this.getFavorites().filter(id => id !== eventId);
    this.saveFavorites(favorites);
  }

  /**
   * Basculer le statut favori d'un événement
   */
  toggleFavorite(eventId: number): boolean {
    if (this.isFavorite(eventId)) {
      this.removeFavorite(eventId);
      return false;
    } else {
      this.addFavorite(eventId);
      return true;
    }
  }

  /**
   * Effacer tous les favoris
   */
  clearFavorites(): void {
    this.saveFavorites([]);
  }

  /**
   * Obtenir le nombre de favoris
   */
  getFavoritesCount(): number {
    return this.getFavorites().length;
  }

  /**
   * Observable du nombre de favoris
   */
  getFavoritesCount$(): Observable<number> {
    return new Observable(observer => {
      this.favorites$.subscribe(favorites => observer.next(favorites.length));
    });
  }
}
