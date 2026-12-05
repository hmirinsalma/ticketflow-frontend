import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';
import { Event } from '../../../core/models/event.model';
import { EventAdapter, EventBackendResponse } from '../../../core/adapters/event.adapter';

@Component({
  imports: [CommonModule],
  selector: 'app-home-page',
  styleUrl: './home-page.scss',
  templateUrl: './home-page.html',
  standalone: true
})
export class HomePage implements OnInit {
  featuredEvents: Event[] = [];
  loading = false;

  constructor(private apiService: ApiService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.loadFeaturedEvents();
  }

  loadFeaturedEvents(): void {
    this.loading = true;
    this.apiService.get<EventBackendResponse[]>('/events', { limit: 6 })
      .subscribe({
        next: (backendEvents) => {
          this.featuredEvents = EventAdapter.adaptList(backendEvents);
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Error loading events:', err);
          this.loading = false;
          this.cdr.detectChanges();
        }
      });
  }
}
