import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export type ErrorType = 'error' | 'warning' | 'info' | 'success';

@Component({
  selector: 'app-error-message',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './error-message.component.html',
  styleUrls: ['./error-message.component.scss']
})
export class ErrorMessageComponent {
  @Input() message: string = '';
  @Input() type: ErrorType = 'error';
  @Input() title?: string;
  @Input() dismissible: boolean = true;
  @Input() showIcon: boolean = true;
  @Output() dismissed = new EventEmitter<void>();

  get icon(): string {
    const icons = {
      error: 'bi-exclamation-circle-fill',
      warning: 'bi-exclamation-triangle-fill',
      info: 'bi-info-circle-fill',
      success: 'bi-check-circle-fill'
    };
    return icons[this.type];
  }

  get defaultTitle(): string {
    const titles = {
      error: 'Erreur',
      warning: 'Attention',
      info: 'Information',
      success: 'Succès'
    };
    return this.title || titles[this.type];
  }

  dismiss(): void {
    this.dismissed.emit();
  }
}
