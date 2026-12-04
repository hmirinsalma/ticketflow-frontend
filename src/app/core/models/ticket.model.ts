export interface Ticket {
  id: number;
  bookingId: number;
  eventId: number;
  eventName?: string;
  customerId: number;
  ticketCode: string;
  status: TicketStatus;
  issuedAt: string;
  scannedAt?: string;
  qrCodeUrl?: string;
  seatNumber?: string;
}

export enum TicketStatus {
  ACTIVE = 'ACTIVE',
  USED = 'USED',
  CANCELLED = 'CANCELLED',
  EXPIRED = 'EXPIRED'
}
