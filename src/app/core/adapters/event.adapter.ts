import { Event, EventStatus } from '../models/event.model';

export interface EventBackendResponse {
  id: number;
  title: string;
  city: string;
  category: string;
  startAt: string;
  price: number;
  capacity: number;
  published: boolean;
  availableSeats: number;
}

export class EventAdapter {
  static adapt(backendEvent: EventBackendResponse): Event {
    return {
      id: backendEvent.id,
      title: backendEvent.title,
      description: '',
      date: backendEvent.startAt,
      location: backendEvent.city,
      category: backendEvent.category,
      price: backendEvent.price,
      capacity: backendEvent.capacity,
      availableSeats: backendEvent.availableSeats,
      totalTickets: backendEvent.capacity,
      availableTickets: backendEvent.availableSeats,
      imageUrl: undefined,
      status: backendEvent.published ? EventStatus.PUBLISHED : EventStatus.DRAFT,
      published: backendEvent.published
    };
  }

  static adaptList(backendEvents: EventBackendResponse[]): Event[] {
    if (!backendEvents || !Array.isArray(backendEvents)) {
      console.error('adaptList: backendEvents is not an array:', backendEvents);
      return [];
    }
    return backendEvents.map(event => this.adapt(event));
  }
}
