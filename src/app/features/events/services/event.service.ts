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
    let params = new HttpParams()
      .set('page', String(page))
      .set('size', String(size));

    if (filter?.category?.trim()) {
      const categoryMap: Record<string, string> = {
        concert: 'MUSIC',
        sport: 'SPORT',
        'théâtre': 'THEATRE',
        theatre: 'THEATRE',
        'conférence': 'CONFERENCE',
        conference: 'CONFERENCE',
        festival: 'FESTIVAL',
        'cinéma': 'CINEMA',
        cinema: 'CINEMA',
        autre: 'OTHER'
      };
      const backendCat = categoryMap[filter.category.toLowerCase()] || filter.category.toUpperCase();
      params = params.set('category', backendCat);
    }
    if (filter?.location?.trim()) params = params.set('city', filter.location.trim());
    if (filter?.minPrice != null) params = params.set('minPrice', String(filter.minPrice));
    if (filter?.maxPrice != null) params = params.set('maxPrice', String(filter.maxPrice));
    if (filter?.startDate?.trim()) params = params.set('startDate', `${filter.startDate}T00:00:00`);
    if (filter?.endDate?.trim()) params = params.set('endDate', `${filter.endDate}T23:59:59`);

    // Utiliser /events au lieu de /paged et filtrer côté client
    return this.http.get<EventBackendResponse[]>(`${this.apiUrl}`, { params }).pipe(
      timeout(10000),
      map(backendEvents => {
        let events = EventAdapter.adaptList(backendEvents || []);
        
        // Filtrer côté client
        if (filter?.category?.trim()) {
          const categoryMap: Record<string, string> = {
            concert: 'MUSIC',
            sport: 'SPORT',
            'théâtre': 'THEATRE',
            theatre: 'THEATRE',
            'conférence': 'CONFERENCE',
            conference: 'CONFERENCE',
            festival: 'FESTIVAL',
            'cinéma': 'CINEMA',
            cinema: 'CINEMA',
            autre: 'OTHER'
          };
          const backendCat = categoryMap[filter.category.toLowerCase()] || filter.category.toUpperCase();
          events = events.filter(e => e.category === backendCat);
        }
        if (filter?.location?.trim()) {
          events = events.filter(e => e.city?.toLowerCase().includes(filter.location!.toLowerCase()));
        }
        if (filter?.minPrice != null) {
          events = events.filter(e => e.price >= filter.minPrice!);
        }
        if (filter?.maxPrice != null) {
          events = events.filter(e => e.price <= filter.maxPrice!);
        }
        
        // Pagination manuelle
        const totalElements = events.length;
        const totalPages = Math.ceil(totalElements / size);
        const start = page * size;
        const end = start + size;
        const content = events.slice(start, end);
        
        return {
          content,
          totalElements,
          totalPages,
          size,
          number: page
        };
      })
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
