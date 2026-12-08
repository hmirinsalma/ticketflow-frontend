import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { Event } from '../../../core/models/event.model';
import { EventAdapter, EventBackendResponse } from '../../../core/adapters/event.adapter';

interface Category {
  name: string;
  value: string;
  icon: string;
}

@Component({
  imports: [CommonModule, RouterModule],
  selector: 'app-home-page',
  styleUrl: './home-page.scss',
  templateUrl: './home-page.html',
  standalone: true
})
export class HomePage implements OnInit {
  popularEvents: Event[] = [];
  loading = false;
  error: string = '';

  categories: Category[] = [
    { name: 'Concert', value: 'MUSIC', icon: 'bi bi-music-note-beamed' },
    { name: 'Sport', value: 'SPORT', icon: 'bi bi-trophy' },
    { name: 'Théâtre', value: 'THEATRE', icon: 'bi bi-masks-theater' },
    { name: 'Conférence', value: 'CONFERENCE', icon: 'bi bi-mic' },
    { name: 'Festival', value: 'FESTIVAL', icon: 'bi bi-stars' },
    { name: 'Autre', value: 'OTHER', icon: 'bi bi-three-dots' }
  ];

  constructor(
    private apiService: ApiService, 
    private cdr: ChangeDetectorRef,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadPopularEvents();
  }

  loadPopularEvents(): void {
    this.loading = true;
    this.error = '';
    
    console.log('🔍 Chargement événements depuis:', `http://localhost:8082/api/v1/events`);
    
    this.apiService.get<EventBackendResponse[]>('/events')
      .subscribe({
        next: (backendEvents) => {
          console.log('✅ Événements reçus (brut):', backendEvents);
          
          // Vérifier si backendEvents est un tableau
          if (!Array.isArray(backendEvents)) {
            console.error('❌ Les données reçues ne sont pas un tableau:', typeof backendEvents, backendEvents);
            this.error = 'Format de données invalide reçu du serveur';
            this.loading = false;
            return;
          }
          
          // Adapter les événements et prendre les 6 premiers
          this.popularEvents = EventAdapter.adaptList(backendEvents).slice(0, 6);
          console.log('✅ Événements adaptés:', this.popularEvents.length, this.popularEvents);
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('❌ Error loading events:', err);
          console.error('❌ Error status:', err.status);
          console.error('❌ Error message:', err.message);
          this.error = 'Impossible de charger les événements. Veuillez réessayer.';
          this.loading = false;
          this.cdr.detectChanges();
        }
      });
  }

  filterByCategory(category: string): void {
    // Naviguer vers la page événements avec le filtre de catégorie
    this.router.navigate(['/events'], { queryParams: { category: category } });
  }

  getCategoryClass(category: string): string {
    const categoryMap: { [key: string]: string } = {
      'MUSIC': 'music',
      'SPORT': 'sport',
      'THEATRE': 'theatre',
      'CONFERENCE': 'conference',
      'FESTIVAL': 'festival',
      'OTHER': 'other'
    };
    return categoryMap[category] || 'other';
  }

  onImageError(event: any): void {
    // Image de fallback si l'image ne charge pas
    event.target.src = 'https://via.placeholder.com/400x250/667eea/ffffff?text=TicketFlow';
  }
}
