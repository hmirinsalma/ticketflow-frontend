import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { Event } from '../../../core/models/event.model';
import { EventAdapter, EventBackendResponse } from '../../../core/adapters/event.adapter';
import { CATEGORIES } from '../../../core/constants/categories';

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
  topSellingEvents: Event[] = [];
  loading = false;
  error: string = '';

  categories = CATEGORIES.map(c => ({
    name: c.name,
    value: c.id,
    icon: c.icon
  }));

  constructor(
    private apiService: ApiService, 
    private cdr: ChangeDetectorRef,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadTopSellingEvents();
  }

  loadTopSellingEvents(): void {
    this.loading = true;
    this.error = '';
    
    console.log('🔍 Chargement événements les plus vendus');
    
    this.apiService.get<EventBackendResponse[]>('/events')
      .subscribe({
        next: (backendEvents) => {
          console.log('✅ Événements reçus:', backendEvents);
          
          if (!Array.isArray(backendEvents)) {
            console.error('❌ Les données reçues ne sont pas un tableau');
            this.error = 'Format de données invalide reçu du serveur';
            this.loading = false;
            return;
          }
          
          // Adapter les événements
          const allEvents = EventAdapter.adaptList(backendEvents);
          
          // Calculer le nombre de places vendues (capacity - availableSeats)
          allEvents.forEach(event => {
            event.soldSeats = event.capacity - event.availableSeats;
          });
          
          // Trier par nombre de places vendues (décroissant) et prendre les 3 premiers
          this.topSellingEvents = allEvents
            .sort((a, b) => (b.soldSeats || 0) - (a.soldSeats || 0))
            .slice(0, 3);
          
          console.log('✅ Top 3 événements vendus:', this.topSellingEvents);
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('❌ Error loading events:', err);
          this.error = 'Impossible de charger les événements. Veuillez réessayer.';
          this.loading = false;
          this.cdr.detectChanges();
        }
      });
  }

  filterByCategory(category: string): void {
    console.log('🎯 Clic sur catégorie:', category);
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
