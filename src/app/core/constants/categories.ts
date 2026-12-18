export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export const CATEGORIES: Category[] = [
  {
    id: 'MUSIC',
    name: 'Musique',
    icon: 'bi-music-note-beamed',
    color: '#8b5cf6'
  },
  {
    id: 'SPORT',
    name: 'Sport',
    icon: 'bi-trophy',
    color: '#10b981'
  },
  {
    id: 'THEATRE',
    name: 'Théâtre',
    icon: 'bi-mask',
    color: '#f59e0b'
  },
  {
    id: 'CONFERENCE',
    name: 'Conférence',
    icon: 'bi-mic',
    color: '#3b82f6'
  },
  {
    id: 'FESTIVAL',
    name: 'Festival',
    icon: 'bi-stars',
    color: '#ec4899'
  },
  {
    id: 'CINEMA',
    name: 'Cinéma',
    icon: 'bi-film',
    color: '#ef4444'
  }
];

export function getCategoryById(id: string): Category | undefined {
  return CATEGORIES.find(c => c.id === id);
}

export function getCategoryName(id: string): string {
  const category = getCategoryById(id);
  return category ? category.name : id;
}
