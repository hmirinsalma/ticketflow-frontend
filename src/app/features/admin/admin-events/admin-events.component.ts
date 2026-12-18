import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { Event } from '../../../core/models/event.model';
import { EventAdapter, EventBackendResponse } from '../../../core/adapters/event.adapter';

type SortColumn = 'title' | 'date' | 'price' | 'category';
type SortDirection = 'asc' | 'desc';
type StatusFilter = 'all' | 'published' | 'draft';

@Component({
  selector: 'app-admin-events',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './admin-events.component.html',
  styleUrls: ['./admin-events.component.scss']
})
export class AdminEventsComponent implements OnInit {
  // Données
  allEvents: Event[] = [];
  filteredEvents: Event[] = [];
  paginatedEvents: Event[] = [];
  
  // Recherche et filtres
  searchQuery: string = '';
  statusFilter: StatusFilter = 'all';
  
  // Tri
  sortColumn: SortColumn = 'date';
  sortDirection: SortDirection = 'desc';
  
  // Pagination
  currentPage: number = 1;
  itemsPerPage: number = 10;
  totalPages: number = 1;
  
  // États
  loading: boolean = false;
  error: string = '';
  
  // Expose Math pour le template
  Math = Math;

  constructor(
    private apiService: ApiService, 
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    console.log('🚀 Admin Events ngOnInit');
    this.loadEvents();
  }

  navigateToForm(): void {
    this.router.navigate(['/admin/event-form']);
  }

  loadEvents(): void {
    console.log('📊 Chargement événements admin...');
    this.loading = true;
    this.error = '';
    this.cdr.detectChanges();
    
    this.apiService.get<EventBackendResponse[]>('/events/all')
      .subscribe({
        next: (backendEvents) => {
          console.log('✅ Events admin reçus:', backendEvents.length);
          this.allEvents = EventAdapter.adaptList(backendEvents);
          this.applyFilters();
          this.loading = false;
          this.cdr.detectChanges();
          console.log('✅ Events affichés:', this.paginatedEvents.length);
        },
        error: (err) => {
          console.error('❌ Erreur chargement événements:', err);
          this.error = 'Impossible de charger les événements';
          this.loading = false;
          this.allEvents = [];
          this.filteredEvents = [];
          this.paginatedEvents = [];
          this.cdr.detectChanges();
        }
      });
  }

  // Filtrage
  applyFilters(): void {
    let events = [...this.allEvents];
    
    // Filtre par recherche
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase();
      events = events.filter(event => 
        event.title.toLowerCase().includes(query) ||
        (event.location && event.location.toLowerCase().includes(query)) ||
        event.category.toLowerCase().includes(query)
      );
    }
    
    // Filtre par statut
    if (this.statusFilter === 'published') {
      events = events.filter(event => event.published);
    } else if (this.statusFilter === 'draft') {
      events = events.filter(event => !event.published);
    }
    
    this.filteredEvents = events;
    this.applySorting();
    this.calculatePagination();
    this.updatePaginatedEvents();
  }

  // Tri
  applySorting(): void {
    this.filteredEvents.sort((a, b) => {
      let comparison = 0;
      
      switch (this.sortColumn) {
        case 'title':
          comparison = a.title.localeCompare(b.title);
          break;
        case 'date':
          const dateA = a.date ? new Date(a.date).getTime() : 0;
          const dateB = b.date ? new Date(b.date).getTime() : 0;
          comparison = dateA - dateB;
          break;
        case 'price':
          comparison = a.price - b.price;
          break;
        case 'category':
          comparison = a.category.localeCompare(b.category);
          break;
      }
      
      return this.sortDirection === 'asc' ? comparison : -comparison;
    });
  }

  sortBy(column: SortColumn): void {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.applySorting();
    this.updatePaginatedEvents();
  }

  getSortIcon(column: SortColumn): string {
    if (this.sortColumn !== column) {
      return 'bi bi-arrow-down-up';
    }
    return this.sortDirection === 'asc' ? 'bi bi-arrow-up' : 'bi bi-arrow-down';
  }

  // Pagination
  calculatePagination(): void {
    this.totalPages = Math.ceil(this.filteredEvents.length / this.itemsPerPage);
    if (this.currentPage > this.totalPages) {
      this.currentPage = Math.max(1, this.totalPages);
    }
  }

  updatePaginatedEvents(): void {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.paginatedEvents = this.filteredEvents.slice(startIndex, endIndex);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePaginatedEvents();
    }
  }

  nextPage(): void {
    this.goToPage(this.currentPage + 1);
  }

  previousPage(): void {
    this.goToPage(this.currentPage - 1);
  }

  getPageNumbers(): number[] {
    const pages: number[] = [];
    const maxVisible = 5;
    
    let startPage = Math.max(1, this.currentPage - Math.floor(maxVisible / 2));
    let endPage = Math.min(this.totalPages, startPage + maxVisible - 1);
    
    if (endPage - startPage < maxVisible - 1) {
      startPage = Math.max(1, endPage - maxVisible + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    
    return pages;
  }

  // Actions
  onSearchChange(): void {
    this.currentPage = 1;
    this.applyFilters();
  }

  onStatusFilterChange(status: StatusFilter): void {
    this.statusFilter = status;
    this.currentPage = 1;
    this.applyFilters();
  }

  togglePublishStatus(event: Event): void {
    if (!event.id) return;
    
    const newStatus = !event.published;
    const action = newStatus ? 'publier' : 'dépublier';
    
    if (!confirm(`Voulez-vous vraiment ${action} cet événement ?`)) {
      return;
    }
    
    // Appeler l'API pour mettre à jour le statut
    this.apiService.put(`/events/${event.id}`, {
      title: event.title,
      description: event.description,
      category: event.category,
      city: event.location,
      startAt: event.date,
      price: event.price,
      capacity: event.capacity,
      imageUrl: event.imageUrl,
      published: newStatus
    }).subscribe({
      next: () => {
        event.published = newStatus;
        console.log(`✅ Événement ${event.id} ${action} avec succès`);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(`❌ Erreur lors de ${action}:`, err);
        alert(`Erreur: Impossible de ${action} l'événement`);
      }
    });
  }

  editEvent(eventId: number): void {
    console.log('Éditer événement:', eventId);
    this.router.navigate(['/admin/event-form', eventId]);
  }

  deleteEvent(eventId: number): void {
    if (!confirm('⚠️ Êtes-vous sûr de vouloir supprimer cet événement ?\n\nCette action est irréversible !')) {
      return;
    }
    
    this.apiService.delete(`/events/${eventId}`).subscribe({
      next: () => {
        console.log(`✅ Événement ${eventId} supprimé`);
        // Retirer l'événement de la liste
        this.allEvents = this.allEvents.filter(e => e.id !== eventId);
        this.applyFilters();
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('❌ Erreur suppression:', err);
        alert('Erreur: Impossible de supprimer l\'événement');
      }
    });
  }

  // Helpers
  getStatusBadgeClass(published: boolean | undefined): string {
    return published ? 'badge-success' : 'badge-warning';
  }

  getStatusText(published: boolean | undefined): string {
    return published ? 'Publié' : 'Brouillon';
  }
  
  getPublishedCount(): number {
    return this.allEvents.filter(e => e.published).length;
  }
  
  getDraftCount(): number {
    return this.allEvents.filter(e => !e.published).length;
  }

  formatDate(date: Date | string | undefined): string {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  formatPrice(price: number): string {
    return `${price.toFixed(2)} DH`;
  }
}
