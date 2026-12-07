import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SkeletonLoaderComponent } from '../skeleton-loader/skeleton-loader.component';

@Component({
  selector: 'app-event-card-skeleton',
  standalone: true,
  imports: [CommonModule, SkeletonLoaderComponent],
  templateUrl: './event-card-skeleton.component.html',
  styleUrls: ['./event-card-skeleton.component.scss']
})
export class EventCardSkeletonComponent {}
