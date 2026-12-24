import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'imageUrl',
  standalone: true
})
export class ImageUrlPipe implements PipeTransform {
  
  transform(url: string | null | undefined): string {
    if (!url) {
      return '/assets/default-event.svg';
    }
    
    // Si l'URL commence par http://localhost:8080/api/v1/images/
    // On la transforme en URL relative pour que le proxy fonctionne
    if (url.startsWith('http://localhost:8080/api/v1/images/')) {
      return url.replace('http://localhost:8080', '');
    }
    
    // Si l'URL est déjà relative, on la retourne telle quelle
    if (url.startsWith('/api/v1/images/')) {
      return url;
    }
    
    // Sinon, on retourne l'URL originale (pour les URLs externes)
    return url;
  }
}
