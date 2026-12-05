import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { EventService } from '../services/event.service';
import { Event } from '../../../core/models/event.model';
import { AuthService } from '../../../core/services/auth.service';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-event-detail',
  standalone: true,
  imports: [CommonModule, LoadingSpinnerComponent],
  templateUrl: './event-detail.component.html',
  styleUrls: ['./event-detail.component.scss']
})
export class EventDetailComponent implements OnInit {
  event: Event | null = null;
  loading = false;
  error: string | null = null;
  isAuthenticated = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private eventService: EventService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.isAuthenticated = !!user;
    });

    const id = Number(this.route.snapshot.params['id']);
    if (isNaN(id)) {
      this.error = 'ID événement invalide';
      return;
    }
    this.loadEvent(id);
  }

  loadEvent(id: number): void {
    this.loading = true;
    this.error = null;
    this.cdr.detectChanges();

    this.eventService.getEventById(id).subscribe({
      next: (event) => {
        console.log('✅ Événement chargé:', event);
        this.event = event;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('❌ Erreur chargement événement:', err);
        if (err.status === 404) {
          this.error = `Événement #${id} introuvable. Vérifiez l'ID ou retournez à la liste.`;
        } else {
          this.error = 'Erreur lors du chargement de l\'événement';
        }
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  onBookNow(): void {
    if (!this.isAuthenticated) {
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: `/events/${this.event?.id}` }
      });
      return;
    }
    this.router.navigate(['/booking', this.event?.id]);
  }

  goBack(): void {
    this.router.navigate(['/events']);
  }
}
