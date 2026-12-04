import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';
import { Event } from '../../../core/models/event.model';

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

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.loadFeaturedEvents();
  }

  loadFeaturedEvents(): void {
    this.loading = true;
    this.apiService.get<Event[]>('/events', { limit: 6 })
      .subscribe({
        next: (events) => {
          this.featuredEvents = events;
          this.loading = false;
        },
        error: (err) => {
          console.error('Error loading events:', err);
          this.loading = false;
        }
      });
  }
}
