import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, debounceTime, distinctUntilChanged, switchMap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Event } from '../models/event.model';
import { EventAdapter, EventBackendResponse } from '../adapters/event.adapter';

export interface SearchResult {
  events: Event[];
  total: number;
  query: string;
}

@Injectable({
  providedIn: 'root'
})
export class SearchService {
  private searchQuery$ = new BehaviorSubject<string>('');
  private recentSearches: string[] = [];
  private readonly RECENT_SEARCHES_KEY = 'ticketflow_recent_searches';
  private readonly MAX_RECENT_SEARCHES = 10;

  constructor(private http: HttpClient) {
    this.loadRecentSearches();
  }

  /**
   * Recherche avec debounce
   */
  search(query: string): Observable<SearchResult> {
    return this.http.get<EventBackendResponse[]>(`${environment.apiUrl}/events/search`, {
      params: { q: query }
    }).pipe(
      switchMap(async (response) => {
        const events = EventAdapter.adaptList(response);
        return {
          events,
          total: events.length,
          query
        };
      })
    );
  }

  /**
   * Observable de recherche avec debounce
   */
  getSearchObservable(): Observable<SearchResult> {
    return this.searchQuery$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(query => query ? this.search(query) : Promise.resolve({ events: [], total: 0, query: '' }))
    );
  }

  /**
   * Mettre à jour la requête de recherche
   */
  updateSearchQuery(query: string): void {
    this.searchQuery$.next(query);
    if (query.trim()) {
      this.addToRecentSearches(query);
    }
  }

  /**
   * Recherche avancée avec filtres
   */
  advancedSearch(filters: {
    query?: string;
    category?: string;
    location?: string;
    minPrice?: number;
    maxPrice?: number;
    startDate?: string;
    endDate?: string;
  }): Observable<Event[]> {
    return this.http.get<EventBackendResponse[]>(`${environment.apiUrl}/events`, {
      params: filters as any
    }).pipe(
      switchMap(async (response) => EventAdapter.adaptList(response))
    );
  }

  /**
   * Ajouter aux recherches récentes
   */
  private addToRecentSearches(query: string): void {
    query = query.trim().toLowerCase();
    
    // Supprimer si déjà présent
    this.recentSearches = this.recentSearches.filter(s => s !== query);
    
    // Ajouter au début
    this.recentSearches.unshift(query);
    
    // Limiter le nombre
    if (this.recentSearches.length > this.MAX_RECENT_SEARCHES) {
      this.recentSearches = this.recentSearches.slice(0, this.MAX_RECENT_SEARCHES);
    }
    
    this.saveRecentSearches();
  }

  /**
   * Obtenir les recherches récentes
   */
  getRecentSearches(): string[] {
    return [...this.recentSearches];
  }

  /**
   * Effacer les recherches récentes
   */
  clearRecentSearches(): void {
    this.recentSearches = [];
    localStorage.removeItem(this.RECENT_SEARCHES_KEY);
  }

  /**
   * Supprimer une recherche récente
   */
  removeRecentSearch(query: string): void {
    this.recentSearches = this.recentSearches.filter(s => s !== query);
    this.saveRecentSearches();
  }

  /**
   * Charger les recherches récentes
   */
  private loadRecentSearches(): void {
    try {
      const saved = localStorage.getItem(this.RECENT_SEARCHES_KEY);
      if (saved) {
        this.recentSearches = JSON.parse(saved);
      }
    } catch (e) {
      console.error('Erreur chargement recherches récentes:', e);
    }
  }

  /**
   * Sauvegarder les recherches récentes
   */
  private saveRecentSearches(): void {
    try {
      localStorage.setItem(this.RECENT_SEARCHES_KEY, JSON.stringify(this.recentSearches));
    } catch (e) {
      console.error('Erreur sauvegarde recherches récentes:', e);
    }
  }
}
