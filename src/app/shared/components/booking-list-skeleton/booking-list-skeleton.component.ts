import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SkeletonLoaderComponent } from '../skeleton-loader/skeleton-loader.component';

@Component({
  selector: 'app-booking-list-skeleton',
  standalone: true,
  imports: [CommonModule, SkeletonLoaderComponent],
  templateUrl: './booking-list-skeleton.component.html',
  styleUrls: ['./booking-list-skeleton.component.scss']
})
export class BookingListSkeletonComponent {
  @Input() rows: number = 5;
  
  columns = [
    { width: '30%' },
    { width: '15%' },
    { width: '15%' },
    { width: '20%' },
    { width: '20%' }
  ];
}
