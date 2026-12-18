import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  loginForm: FormGroup;
  loading = false;
  error: string | null = null;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      return;
    }

    this.loading = true;
    this.error = null;
    this.cdr.detectChanges();

    const { email, password } = this.loginForm.value;

    this.authService.login(email, password).subscribe({
      next: (response: any) => {
        console.log('📥 Réponse login reçue:', response);
        this.loading = false;
        
        // Vérifier si la réponse indique un échec (mot de passe incorrect, etc.)
        if (response.success === false) {
          console.log('❌ Échec login:', response.code);
          // Afficher le message d'erreur approprié
          switch (response.code) {
            case 'ACCOUNT_NOT_FOUND':
              this.error = 'Aucun compte associé à cette adresse email. Veuillez vous inscrire.';
              break;
            case 'INVALID_CREDENTIALS':
              this.error = 'Mot de passe incorrect.';
              break;
            case 'SERVER_ERROR':
              this.error = 'Erreur serveur. Veuillez réessayer.';
              break;
            default:
              this.error = response.message || 'Erreur de connexion.';
          }
          this.cdr.detectChanges();
          return;
        }
        
        console.log('✅ Login réussi, redirection...');
        // Connexion réussie - redirection selon le rôle
        if (response.role === 'ADMIN') {
          this.router.navigate(['/admin/dashboard']);
        } else {
          this.router.navigate(['/']);
        }
      },
      error: (err) => {
        console.error('❌ Erreur HTTP login:', err);
        this.loading = false;
        this.error = 'Impossible de contacter le serveur. Vérifiez que le backend est démarré.';
        this.cdr.detectChanges();
      }
    });
  }

  get email() {
    return this.loginForm.get('email');
  }

  get password() {
    return this.loginForm.get('password');
  }
}
