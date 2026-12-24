export interface Booking {
  id: number;
  customerId: number;
  eventId: number;
  eventName?: string;
  quantity: number;
  totalPrice: number;
  status: BookingStatus;
  createdAt: string;
  expiresAt?: string;
}

export enum BookingStatus {
  PENDING_PAYMENT = 'PENDING_PAYMENT',  // En attente de paiement
  CONFIRMED = 'CONFIRMED',              // Réservation confirmée
  CANCELLED = 'CANCELLED',              // Annulée
  EXPIRED = 'EXPIRED'                   // Expirée (délai paiement dépassé)
}

export interface BookingRequest {
  eventId: number;
  quantity: number;
  idempotencyKey?: string;
}
