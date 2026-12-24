import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService, AuthResponse } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  standalone: true,
  selector: 'app-profile-page',
  styleUrl: './profile-page.scss',
  templateUrl: './profile-page.html',
})
export class ProfilePage implements OnInit {
  user: AuthResponse | null = null;
  profileForm: FormGroup;
  saving = false;
  saved = false;
  error: string | null = null;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private toast: ToastService,
    private cdr: ChangeDetectorRef
  ) {
    this.profileForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: [{ value: '', disabled: true }],
      phone: ['']
    });
  }

  ngOnInit(): void {
    this.user = this.authService.getCurrentUser();
    if (this.user) {
      this.profileForm.patchValue({
        firstName: this.user.firstName,
        lastName: this.user.lastName,
        email: this.user.email,
        phone: this.user.phone || ''
      });
      this.authService.getProfile(this.user.id).subscribe({
        next: (profile) => {
          this.profileForm.patchValue({
            firstName: profile.firstName,
            lastName: profile.lastName,
            email: profile.email,
            phone: profile.phone || ''
          });
          this.cdr.detectChanges();
        },
        error: () => {}
      });
    }
  }

  onSave(): void {
    if (!this.user || this.profileForm.invalid) return;
    this.saving = true;
    this.saved = false;
    this.error = null;

    const { firstName, lastName, phone } = this.profileForm.getRawValue();
    this.authService.updateProfile(this.user.id, { firstName, lastName, phone }).subscribe({
      next: () => {
        this.user = this.authService.getCurrentUser();
        this.saving = false;
        this.saved = true;
        this.toast.success('Profil mis à jour avec succès');
        this.cdr.detectChanges();
      },
      error: () => {
        this.saving = false;
        this.error = 'Impossible de mettre à jour le profil. Réessayez plus tard.';
        this.cdr.detectChanges();
      }
    });
  }

  get initials(): string {
    if (!this.user) return 'TF';
    return `${(this.user.firstName || '')[0] || ''}${(this.user.lastName || '')[0] || ''}`.toUpperCase() || 'TF';
  }
}
