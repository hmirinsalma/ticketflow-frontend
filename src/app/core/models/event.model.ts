export interface Event {
  id: number;
  title: string;
  description?: string;
  date?: string;
  startAt?: string;
  location?: string;
  city?: string;
  category: string;
  price: number;
  capacity: number;
  availableSeats: number;
  soldSeats?: number;
  totalTickets?: number;
  availableTickets?: number;
  imageUrl?: string;
  published?: boolean;
  status?: EventStatus;
}

export enum EventStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  CLOSED = 'CLOSED'
}
