import { Injectable } from '@angular/core';
import { Event } from '../models/event.model';

@Injectable({
  providedIn: 'root'
})
export class ShareService {

  /**
   * Partager sur Facebook
   */
  shareOnFacebook(event: Event, url: string): void {
    const shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
    this.openShareWindow(shareUrl);
  }

  /**
   * Partager sur Twitter
   */
  shareOnTwitter(event: Event, url: string): void {
    const text = `Découvrez ${event.title} - ${event.location}`;
    const shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
    this.openShareWindow(shareUrl);
  }

  /**
   * Partager sur WhatsApp
   */
  shareOnWhatsApp(event: Event, url: string): void {
    const text = `${event.title} - ${event.location} - ${event.price} MAD`;
    const shareUrl = `https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`;
    this.openShareWindow(shareUrl);
  }

  /**
   * Partager sur LinkedIn
   */
  shareOnLinkedIn(event: Event, url: string): void {
    const shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
    this.openShareWindow(shareUrl);
  }

  /**
   * Partager par email
   */
  shareByEmail(event: Event, url: string): void {
    const subject = `Découvrez: ${event.title}`;
    const body = `Je voulais partager cet événement avec vous:\n\n${event.title}\n${event.location}\nDate: ${event.date}\n\n${url}`;
    window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  /**
   * Copier le lien dans le presse-papiers
   */
  async copyLink(url: string): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(url);
      return true;
    } catch (err) {
      console.error('Erreur copie lien:', err);
      // Fallback pour anciens navigateurs
      return this.fallbackCopyLink(url);
    }
  }

  /**
   * Fallback pour copier le lien (anciens navigateurs)
   */
  private fallbackCopyLink(url: string): boolean {
    const textArea = document.createElement('textarea');
    textArea.value = url;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    document.body.appendChild(textArea);
    textArea.select();
    
    try {
      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);
      return successful;
    } catch (err) {
      document.body.removeChild(textArea);
      return false;
    }
  }

  /**
   * Partage natif (si supporté par le navigateur)
   */
  async nativeShare(event: Event, url: string): Promise<boolean> {
    if (navigator.share) {
      try {
        await navigator.share({
          title: event.title,
          text: `${event.title} - ${event.location}`,
          url: url
        });
        return true;
      } catch (err) {
        console.error('Erreur partage natif:', err);
        return false;
      }
    }
    return false;
  }

  /**
   * Vérifier si le partage natif est supporté
   */
  isNativeShareSupported(): boolean {
    return 'share' in navigator;
  }

  /**
   * Ouvrir fenêtre de partage
   */
  private openShareWindow(url: string): void {
    const width = 600;
    const height = 400;
    const left = (screen.width / 2) - (width / 2);
    const top = (screen.height / 2) - (height / 2);
    
    window.open(
      url,
      'share',
      `width=${width},height=${height},left=${left},top=${top}`
    );
  }

  /**
   * Générer l'URL complète d'un événement
   */
  getEventUrl(eventId: number): string {
    return `${window.location.origin}/events/${eventId}`;
  }
}
