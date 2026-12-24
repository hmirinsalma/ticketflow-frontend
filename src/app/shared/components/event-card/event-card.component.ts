import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Event } from '../../../core/models/event.model';
import { ImageUrlPipe } from '../../pipes/image-url.pipe';

@Component({
  selector: 'app-event-card',
  standalone: true,
  imports: [CommonModule, ImageUrlPipe],
  templateUrl: './event-card.component.html',
  styleUrls: ['./event-card.component.scss']
})
export class EventCardComponent {
  @Input() event!: Event;
  @Output() viewDetails = new EventEmitter<number>();

  onViewDetails(): void {
    this.viewDetails.emit(this.event.id);
  }

  get availabilityClass(): string {
    if ((this.event.availableTickets ?? 0) === 0) return 'text-danger';
    if ((this.event.availableTickets ?? 0) < 10) return 'text-warning';
    return 'text-success';
  }

  get availabilityText(): string {
    if ((this.event.availableTickets ?? 0) === 0) return 'Complet';
    if ((this.event.availableTickets ?? 0) < 10) return `${this.event.availableTickets} places restantes`;
    return `${this.event.availableTickets} places disponibles`;
  }
}
