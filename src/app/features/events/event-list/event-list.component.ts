import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { ReactiveFormsModule, FormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { EventService, EventFilter } from '../services/event.service';
import { Event } from '../../../core/models/event.model';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { CATEGORIES } from '../../../core/constants/categories';

@Component({
  selector: 'app-event-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, LoadingSpinnerComponent],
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

  categories = CATEGORIES;

  constructor(
    private eventService: EventService,
    private router: Router,
    private route: ActivatedRoute,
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
    // Lire le paramètre category depuis l'URL
    this.route.queryParams.subscribe(params => {
      if (params['category']) {
        const category = params['category'];
        console.log('📂 Catégorie depuis URL:', category);
        
        // Le paramètre est déjà au format backend (MUSIC, SPORT, etc.)
        // On doit le convertir vers le format français pour le formulaire
        const categoryMap: { [key: string]: string } = {
          'MUSIC': 'Concert',
          'SPORT': 'Sport',
          'THEATRE': 'Théâtre',
          'CONFERENCE': 'Conférence',
          'FESTIVAL': 'Festival',
          'CINEMA': 'Cinéma',
          'OTHER': 'Autre'
        };
        
        const mappedCategory = categoryMap[category.toUpperCase()] || category;
        console.log('📂 Catégorie mappée pour le filtre:', mappedCategory);
        
        this.filterForm.patchValue({ category: mappedCategory });
        this.selectedCategory = mappedCategory;
      }
      
      this.loadEvents();
    });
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

    this.eventService.getEvents(this.currentPage, this.pageSize, cleanFilter).subscribe({
      next: (response) => {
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
      const catMap: Record<string, string> = {
        CONCERT: 'MUSIC',
        SPORT: 'SPORT',
        THÉÂTRE: 'THEATRE',
        CONFÉRENCE: 'CONFERENCE',
        FESTIVAL: 'FESTIVAL',
        CINÉMA: 'CINEMA',
        AUTRE: 'OTHER'
      };
      const normalized = catMap[this.selectedCategory.toUpperCase()] || this.selectedCategory.toUpperCase();
      copy = copy.filter(e => {
        const ec = (e.category || '').toUpperCase();
        return ec === normalized || (catMap[ec] || ec) === normalized;
      });
    }

    if (this.sortBy === 'price_asc') copy.sort((a, b) => a.price - b.price);
    if (this.sortBy === 'price_desc') copy.sort((a, b) => b.price - a.price);
    if (this.sortBy === 'date_asc') copy.sort((a, b) => new Date(a.date || a.startAt || '').getTime() - new Date(b.date || b.startAt || '').getTime());
    if (this.sortBy === 'date_desc') copy.sort((a, b) => new Date(b.date || b.startAt || '').getTime() - new Date(a.date || a.startAt || '').getTime());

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
