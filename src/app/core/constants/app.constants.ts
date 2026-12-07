/**
 * Constantes de l'application TicketFlow
 */

export const APP_CONSTANTS = {
  // Pagination
  DEFAULT_PAGE_SIZE: 12,
  PAGE_SIZE_OPTIONS: [6, 12, 24, 48],

  // Réservation
  MAX_TICKETS_PER_BOOKING: 10,
  MIN_TICKETS_PER_BOOKING: 1,

  // Paiement
  SUPPORTED_CURRENCIES: ['MAD', 'EUR', 'USD'],
  DEFAULT_CURRENCY: 'MAD',

  // Formats de date
  DATE_FORMAT: 'dd/MM/yyyy',
  DATETIME_FORMAT: 'dd/MM/yyyy HH:mm',
  TIME_FORMAT: 'HH:mm',

  // Timeouts
  HTTP_TIMEOUT: 30000, // 30 secondes
  DEBOUNCE_TIME: 300, // 300ms pour recherche

  // Messages
  SUCCESS_DURATION: 3000, // 3 secondes
  ERROR_DURATION: 5000, // 5 secondes

  // Validation
  MIN_PASSWORD_LENGTH: 8,
  MAX_FILE_SIZE: 5 * 1024 * 1024, // 5 MB
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],

  // Routes API
  API_ENDPOINTS: {
    EVENTS: '/events',
    BOOKINGS: '/bookings',
    PAYMENTS: '/payments',
    TICKETS: '/tickets',
    CUSTOMERS: '/customers',
    NOTIFICATIONS: '/notifications'
  },

  // Catégories d'événements
  EVENT_CATEGORIES: [
    { value: 'CONCERT', label: 'Concert', icon: 'bi-music-note-beamed' },
    { value: 'SPORT', label: 'Sport', icon: 'bi-trophy' },
    { value: 'THEATRE', label: 'Théâtre', icon: 'bi-masks-theater' },
    { value: 'CONFERENCE', label: 'Conférence', icon: 'bi-people' },
    { value: 'FESTIVAL', label: 'Festival', icon: 'bi-calendar-event' },
    { value: 'EXHIBITION', label: 'Exposition', icon: 'bi-palette' },
    { value: 'OTHER', label: 'Autre', icon: 'bi-three-dots' }
  ],

  // Statuts
  BOOKING_STATUS: {
    PENDING: 'En attente',
    CONFIRMED: 'Confirmée',
    CANCELLED: 'Annulée',
    EXPIRED: 'Expirée'
  },

  PAYMENT_STATUS: {
    PENDING: 'En attente',
    COMPLETED: 'Complété',
    FAILED: 'Échoué',
    REFUNDED: 'Remboursé'
  },

  TICKET_STATUS: {
    ACTIVE: 'Actif',
    USED: 'Utilisé',
    CANCELLED: 'Annulé',
    EXPIRED: 'Expiré'
  },

  // Villes du Maroc
  MOROCCAN_CITIES: [
    'Casablanca',
    'Rabat',
    'Marrakech',
    'Fès',
    'Tanger',
    'Agadir',
    'Meknès',
    'Oujda',
    'Kenitra',
    'Tétouan',
    'Safi',
    'El Jadida',
    'Essaouira'
  ],

  // Méthodes de paiement
  PAYMENT_METHODS: [
    { value: 'CREDIT_CARD', label: 'Carte bancaire', icon: 'bi-credit-card' },
    { value: 'DEBIT_CARD', label: 'Carte de débit', icon: 'bi-credit-card-2-front' },
    { value: 'PAYPAL', label: 'PayPal', icon: 'bi-paypal', disabled: true },
    { value: 'CASH', label: 'Espèces', icon: 'bi-cash-stack', disabled: true }
  ],

  // Messages par défaut
  MESSAGES: {
    BOOKING_SUCCESS: 'Réservation créée avec succès!',
    PAYMENT_SUCCESS: 'Paiement effectué avec succès!',
    BOOKING_CANCELLED: 'Réservation annulée',
    ERROR_GENERIC: 'Une erreur est survenue. Veuillez réessayer.',
    ERROR_NETWORK: 'Erreur de connexion. Vérifiez votre connexion internet.',
    ERROR_SERVER: 'Erreur serveur. Veuillez réessayer plus tard.',
    NO_RESULTS: 'Aucun résultat trouvé',
    LOADING: 'Chargement en cours...'
  }
};

/**
 * Regex patterns
 */
export const PATTERNS = {
  EMAIL: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
  PHONE_MA: /^(0[567]\d{8}|(\+212|00212)[567]\d{8})$/,
  CARD_NUMBER: /^\d{16}$/,
  CVV: /^\d{3,4}$/,
  EXPIRY_DATE: /^(0[1-9]|1[0-2])\/\d{2}$/,
  POSTAL_CODE_MA: /^\d{5}$/
};
