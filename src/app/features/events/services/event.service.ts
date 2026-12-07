import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map, timeout, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';
import { Event } from '../../../core/models/event.model';
import { EventAdapter, EventBackendResponse } from '../../../core/adapters/event.adapter';
import { CacheService } from '../../../core/services/cache.service';

export interface EventFilter {
  category?: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  minPrice?: number;
  maxPrice?: number;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

@Injectable({
  providedIn: 'root'
})
export class EventService {
  private apiUrl = `${environment.apiUrl}/events`;

  constructor(private http: HttpClient, private cache: CacheService) {}

  getEvents(page = 0, size = 12, filter?: EventFilter): Observable<PageResponse<Event>> {
    const cacheKey = `events_${page}_${size}_${JSON.stringify(filter)}`;
    const cached = this.cache.get<PageResponse<Event>>(cacheKey);
    if (cached) {
      console.log('✅ Cache hit:', cacheKey);
      return of(cached);
    }

    let params = new HttpParams();

    return this.http.get<PageResponse<EventBackendResponse>>(this.apiUrl, { params }).pipe(
      timeout(10000),
      map(response => {
        let adaptedEvents = EventAdapter.adaptList(response.content);
        
        console.log('🔍 Filtre reçu:', filter);
        console.log('📊 Total événements avant filtre:', adaptedEvents.length);
        
        // Vérifier si un filtre est réellement actif
        const hasActiveFilter = filter && (
          (filter.category != null && filter.category.trim() !== '') ||
          (filter.location != null && filter.location.trim() !== '') ||
          (filter.minPrice != null) ||
          (filter.maxPrice != null) ||
          (filter.startDate != null && filter.startDate.trim() !== '') ||
          (filter.endDate != null && filter.endDate.trim() !== '')
        );
        
        console.log('🎯 Filtre actif?', hasActiveFilter);
        
        // Filtrage côté client UNIQUEMENT si un filtre est actif
        if (hasActiveFilter) {
          adaptedEvents = adaptedEvents.filter(event => {
            let matches = true;
            
            if (filter.category && filter.category.trim() !== '') {
              const eventCategory = (event.category || '').toLowerCase();
              const filterCategory = filter.category.toLowerCase();
              const categoryMatch = eventCategory.includes(filterCategory);
              console.log(`Category: "${event.category}" includes "${filter.category}"? ${categoryMatch}`);
              matches = matches && categoryMatch;
            }
            
            if (filter.location && filter.location.trim() !== '') {
              const eventLocation = (event.location || '').toLowerCase();
              const filterLocation = filter.location.toLowerCase().trim();
              const locationMatch = eventLocation.includes(filterLocation);
              console.log(`Location: "${event.location}" includes "${filter.location}"? ${locationMatch}`);
              matches = matches && locationMatch;
            }
            
            if (filter.minPrice !== null && filter.minPrice !== undefined) {
              matches = matches && event.price >= Number(filter.minPrice);
            }
            
            if (filter.maxPrice !== null && filter.maxPrice !== undefined) {
              matches = matches && event.price <= Number(filter.maxPrice);
            }
            
            if (filter.startDate && filter.startDate.trim() !== '') {
              const eventDate = new Date(event.date || event.startAt || '');
              const filterDate = new Date(filter.startDate);
              matches = matches && eventDate >= filterDate;
            }
            
            if (filter.endDate && filter.endDate.trim() !== '') {
              const eventDate = new Date(event.date || event.startAt || '');
              const filterDate = new Date(filter.endDate);
              matches = matches && eventDate <= filterDate;
            }
            
            return matches;
          });
        }
        
        console.log('📊 Total événements après filtre:', adaptedEvents.length);
        
        const start = page * size;
        const end = start + size;
        const paginatedEvents = adaptedEvents.slice(start, end);
        
        return {
          content: paginatedEvents,
          totalElements: adaptedEvents.length,
          totalPages: Math.ceil(adaptedEvents.length / size),
          size: size,
          number: page
        };
      }),
      tap(result => this.cache.set(cacheKey, result))
    );
  }

  getEventById(id: number): Observable<Event> {
    return this.http.get<EventBackendResponse>(`${this.apiUrl}/${id}`).pipe(
      map(backendEvent => EventAdapter.adapt(backendEvent))
    );
  }

  searchEvents(query: string): Observable<Event[]> {
    return this.http.get<EventBackendResponse[]>(`${this.apiUrl}/search`, {
      params: { q: query }
    }).pipe(
      map(backendEvents => EventAdapter.adaptList(backendEvents))
    );
  }
}
