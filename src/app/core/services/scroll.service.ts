import { Injectable } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { ViewportScroller } from '@angular/common';
import { filter } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ScrollService {
  constructor(
    private router: Router,
    private viewportScroller: ViewportScroller
  ) {}

  /**
   * Scroll to top automatiquement sur chaque changement de route
   */
  initScrollToTop(): void {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        this.scrollToTop();
      });
  }

  /**
   * Scroll vers le haut de la page
   * @param behavior 'auto' | 'smooth'
   */
  scrollToTop(behavior: ScrollBehavior = 'smooth'): void {
    window.scrollTo({
      top: 0,
      behavior: behavior
    });
  }

  /**
   * Scroll vers un élément spécifique
   * @param elementId L'ID de l'élément
   */
  scrollToElement(elementId: string): void {
    this.viewportScroller.scrollToAnchor(elementId);
  }

  /**
   * Scroll vers une position spécifique
   * @param position [x, y]
   */
  scrollToPosition(position: [number, number]): void {
    this.viewportScroller.scrollToPosition(position);
  }

  /**
   * Obtenir la position actuelle du scroll
   */
  getScrollPosition(): [number, number] {
    return this.viewportScroller.getScrollPosition();
  }
}
