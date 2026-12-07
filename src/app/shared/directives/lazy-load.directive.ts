import { Directive, ElementRef, Input, OnInit } from '@angular/core';

@Directive({
  selector: '[lazyLoad]',
  standalone: true
})
export class LazyLoadDirective implements OnInit {
  @Input() lazyLoad!: string;
  @Input() defaultImage = 'assets/default-event.jpg';

  private observer!: IntersectionObserver;

  constructor(private el: ElementRef) {}

  ngOnInit(): void {
    // Affiche l'image par défaut d'abord
    this.el.nativeElement.src = this.defaultImage;

    // Observe quand l'image entre dans le viewport
    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          this.el.nativeElement.src = this.lazyLoad;
          this.observer.unobserve(this.el.nativeElement);
        }
      });
    }, { threshold: 0.1 });

    this.observer.observe(this.el.nativeElement);
  }
}
