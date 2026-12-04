export interface Event {
  id: number;
  title: string;
  description: string;
  date: string;
  location: string;
  category: string;
  price: number;
  capacity: number;
  availableSeats: number;
  totalTickets: number;
  availableTickets: number;
  imageUrl?: string;
  status: EventStatus;
}

export enum EventStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  CLOSED = 'CLOSED'
}
