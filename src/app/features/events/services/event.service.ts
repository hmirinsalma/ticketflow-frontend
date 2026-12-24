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

    return this.http.get<PageResponse<EventBackendResponse>>(`${this.apiUrl}/paged`, { params }).pipe(
      timeout(10000),
      map(res => ({
        content: EventAdapter.adaptList(res.content || []),
        totalElements: res.totalElements ?? 0,
        totalPages: res.totalPages ?? 0,
        size: res.size ?? size,
        number: res.number ?? page
      }))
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
