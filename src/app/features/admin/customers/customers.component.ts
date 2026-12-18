import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './customers.component.html',
  styleUrls: ['./customers.component.scss']
})
export class CustomersComponent implements OnInit {
  customers: any[] = [];
  filteredCustomers: any[] = [];
  searchQuery = '';
  loading = true;

  constructor(
    private apiService: ApiService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    console.log('🚀 Admin Customers ngOnInit');
    this.loadCustomers();
  }

  loadCustomers(): void {
    console.log('📊 Chargement clients admin...');
    this.loading = true;
    this.cdr.detectChanges();
    
    this.apiService.get<any[]>('/customers').subscribe({
      next: (data) => {
        console.log('✅ Customers admin reçus:', data.length);
        this.customers = data;
        this.filteredCustomers = data;
        this.loading = false;
        this.cdr.detectChanges();
        console.log('✅ Customers affichés:', this.filteredCustomers.length);
      },
      error: (err) => {
        console.error('❌ Erreur chargement clients:', err);
        this.loading = false;
        this.customers = [];
        this.filteredCustomers = [];
        this.cdr.detectChanges();
      }
    });
  }

  onSearchChange(): void {
    const query = this.searchQuery.toLowerCase();
    this.filteredCustomers = this.customers.filter(c =>
      c.firstName?.toLowerCase().includes(query) ||
      c.lastName?.toLowerCase().includes(query) ||
      c.email?.toLowerCase().includes(query)
    );
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('fr-FR');
  }
}
