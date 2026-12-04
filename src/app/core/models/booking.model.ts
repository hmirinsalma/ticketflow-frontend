export interface Booking {
  id: number;
  customerId: number;
  eventId: number;
  eventName?: string;
  quantity: number;
  totalPrice: number;
  status: BookingStatus;
  createdAt: string;
}

export enum BookingStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
  EXPIRED = 'EXPIRED'
}

export interface BookingRequest {
  eventId: number;
  quantity: number;
}
