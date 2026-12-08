import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ReactiveFormsModule, FormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { EventService, EventFilter } from '../services/event.service';
import { Event } from '../../../core/models/event.model';
import { EventCardComponent } from '../../../shared/components/event-card/event-card.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-event-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, EventCardComponent, LoadingSpinnerComponent],
  templateUrl: './event-list.component.html',
  styleUrls: ['./event-list.component.scss']
})
export class EventListComponent implements OnInit {
  events: Event[] = [];
  loading = false;
  error: string | null = null;
  sortBy = '';
  selectedCategory: string | null = null;

  currentPage = 0;
  pageSize = 12;
  totalPages = 0;
  totalElements = 0;

  filterForm: FormGroup;
  showFilters = false;

  categories = ['Concert', 'Sport', 'Théâtre', 'Conférence', 'Festival', 'Autre'];

  constructor(
    private eventService: EventService,
    private router: Router,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {
    this.filterForm = this.fb.group({
      category: [null],
      location: [null],
      startDate: [null],
      endDate: [null],
      minPrice: [null],
      maxPrice: [null]
    });
  }

  ngOnInit(): void {
    this.loadEvents();
  }

  loadEvents(): void {
    this.loading = true;
    this.error = null;

    // Nettoyer le filtre - convertir les strings vides en null
    const rawFilter = this.filterForm.value;
    const cleanFilter: EventFilter = {
      category: (rawFilter.category && rawFilter.category.trim() !== '') ? rawFilter.category : null,
      location: (rawFilter.location && rawFilter.location.trim() !== '') ? rawFilter.location : null,
      startDate: (rawFilter.startDate && rawFilter.startDate.trim() !== '') ? rawFilter.startDate : null,
      endDate: (rawFilter.endDate && rawFilter.endDate.trim() !== '') ? rawFilter.endDate : null,
      minPrice: (rawFilter.minPrice !== null && rawFilter.minPrice !== undefined && rawFilter.minPrice !== '') ? rawFilter.minPrice : null,
      maxPrice: (rawFilter.maxPrice !== null && rawFilter.maxPrice !== undefined && rawFilter.maxPrice !== '') ? rawFilter.maxPrice : null
    };

    console.log('🧹 Filtre nettoyé:', cleanFilter);

    this.eventService.getEvents(this.currentPage, this.pageSize, cleanFilter).subscribe({
      next: (response) => {
        console.log('✅ Events loaded:', response);
        this.events = response.content;
        this.totalPages = response.totalPages;
        this.totalElements = response.totalElements;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('❌ Error loading events:', err);
        this.error = 'Erreur lors du chargement des événements';
        this.loading = false;
        this.cdr.detectChanges();
      },
      complete: () => {
        console.log('🏁 Request complete');
      }
    });
  }

  onFilterChange(): void {
    this.currentPage = 0;
    this.loadEvents();
  }

  resetFilters(): void {
    this.filterForm.reset({
      category: null,
      location: null,
      startDate: null,
      endDate: null,
      minPrice: null,
      maxPrice: null
    });
    this.currentPage = 0;
    this.loadEvents();
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadEvents();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  onViewDetails(eventId: number): void {
    this.router.navigate(['/events', eventId]);
  }

  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i);
  }

  get sortedEvents(): Event[] {
    let copy = [...this.events];
    if (this.selectedCategory) {
      copy = copy.filter(e => (e.category || '').toUpperCase() === this.selectedCategory!.toUpperCase());
    }
    if (this.sortBy === 'price_asc') return copy.sort((a, b) => a.price - b.price);
    if (this.sortBy === 'price_desc') return copy.sort((a, b) => b.price - a.price);
    if (this.sortBy === 'date_asc') return copy.sort((a, b) => new Date(a.date || a.startAt || '').getTime() - new Date(b.date || b.startAt || '').getTime());
    if (this.sortBy === 'date_desc') return copy.sort((a, b) => new Date(b.date || b.startAt || '').getTime() - new Date(a.date || a.startAt || '').getTime());
    return copy;
  }

  filterByCategory(category: string | null): void {
    this.selectedCategory = category;
    this.cdr.detectChanges();
  }

  min(a: number, b: number): number {
    return Math.min(a, b);
  }

  onSortChange(): void {
    this.cdr.detectChanges();
  }
}
