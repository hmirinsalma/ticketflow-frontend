import { Directive, ElementRef, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';

@Directive({
  selector: '[appInfiniteScroll]',
  standalone: true
})
export class InfiniteScrollDirective implements OnInit, OnDestroy {
  @Output() scrolled = new EventEmitter<void>();
  @Input() scrollThreshold = 200; // pixels from bottom to trigger
  @Input() scrollDebounce = 300; // milliseconds

  private observer!: IntersectionObserver;
  private debounceTimer?: number;

  constructor(private el: ElementRef) {}

  ngOnInit(): void {
    const options = {
      root: null,
      rootMargin: `${this.scrollThreshold}px`,
      threshold: 0.1
    };

    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          this.onScroll();
        }
      });
    }, options);

    this.observer.observe(this.el.nativeElement);
  }

  ngOnDestroy(): void {
    if (this.observer) {
      this.observer.disconnect();
    }
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
    }
  }

  private onScroll(): void {
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
    }

    this.debounceTimer = window.setTimeout(() => {
      this.scrolled.emit();
    }, this.scrollDebounce);
  }
}
