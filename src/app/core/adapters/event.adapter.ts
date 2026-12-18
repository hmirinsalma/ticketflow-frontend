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
  imageUrl?: string | null;
  description?: string | null;
}

export class EventAdapter {
  // Images par défaut par catégorie
  private static readonly DEFAULT_IMAGES: { [key: string]: string } = {
    'SPORT': 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&h=600&fit=crop',
    'MUSIC': 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=800&h=600&fit=crop',
    'THEATRE': 'https://images.unsplash.com/photo-1503095396549-807759245b35?w=800&h=600&fit=crop',
    'CONFERENCE': 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=600&fit=crop',
    'FESTIVAL': 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=800&h=600&fit=crop',
    'CINEMA': 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=800&h=600&fit=crop',
    'DEFAULT': 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&h=600&fit=crop'
  };

  static adapt(backendEvent: EventBackendResponse): Event {
    // Utiliser l'imageUrl du backend, ou une image par défaut selon la catégorie
    const imageUrl = backendEvent.imageUrl || 
                     this.DEFAULT_IMAGES[backendEvent.category?.toUpperCase()] || 
                     this.DEFAULT_IMAGES['DEFAULT'];

    return {
      id: backendEvent.id,
      title: backendEvent.title,
      description: backendEvent.description || '',
      date: backendEvent.startAt,
      location: backendEvent.city,
      category: backendEvent.category,
      price: backendEvent.price,
      capacity: backendEvent.capacity,
      availableSeats: backendEvent.availableSeats,
      totalTickets: backendEvent.capacity,
      availableTickets: backendEvent.availableSeats,
      imageUrl: imageUrl,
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
