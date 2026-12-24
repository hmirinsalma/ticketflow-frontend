import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { CATEGORIES } from '../../../core/constants/categories';
import { ApiService } from '../../../core/services/api.service';
import { environment } from '../../../../environments/environment';

// Validateur personnalisé : date au moins 24h dans le futur
function futureDateValidator(control: AbstractControl): ValidationErrors | null {
  if (!control.value) return null;
  const inputDate = new Date(control.value);
  const minDate = new Date();
  minDate.setHours(minDate.getHours() + 24);
  return inputDate >= minDate ? null : { pastDate: true };
}

@Component({
  selector: 'app-event-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './event-form.component.html',
  styleUrls: ['./event-form.component.scss']
})
export class EventFormComponent implements OnInit, OnDestroy {
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  
  eventForm!: FormGroup;
  isEditMode = false;
  eventId: number | null = null;
  previewImage: string = '';
  autoSaveStatus: 'saved' | 'saving' | 'unsaved' = 'unsaved';
  lastSaved: Date | null = null;
  private autoSaveInterval: any;

  // Upload d'image
  selectedFile: File | null = null;
  uploading = false;
  uploadSuccess = false;
  uploadError: string | null = null;

  categories = CATEGORIES;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.eventId = this.route.snapshot.params['id'] ? +this.route.snapshot.params['id'] : null;
    this.isEditMode = !!this.eventId;

    this.eventForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      category: ['', Validators.required],
      city: ['', Validators.required],
      startAt: ['', [Validators.required, futureDateValidator]],
      price: [0, [Validators.required, Validators.min(0)]],
      capacity: [100, [Validators.required, Validators.min(1)]],
      imageUrl: ['']
    });

    // Si mode édition, charger l'événement
    if (this.isEditMode && this.eventId) {
      this.loadEvent(this.eventId);
    } else {
      // Charger le brouillon sauvegardé si existe
      const draft = localStorage.getItem('event_draft');
      if (draft) {
        this.eventForm.patchValue(JSON.parse(draft));
        this.autoSaveStatus = 'saved';
      }
    }

    // Prévisualisation image
    this.eventForm.get('imageUrl')?.valueChanges.subscribe(url => {
      this.previewImage = url || '';
      this.uploadSuccess = false;
      this.uploadError = null;
    });

    // Auto-save toutes les 30 secondes
    this.autoSaveInterval = setInterval(() => {
      this.autoSave();
    }, 30000);
  }

  loadEvent(eventId: number): void {
    this.apiService.get<any>(`/events/admin/${eventId}`).subscribe({
      next: (event) => {
        let formattedDate = '';
        if (event.startAt) {
          const d = new Date(event.startAt);
          const pad = (n: number) => String(n).padStart(2, '0');
          formattedDate = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
        }

        this.eventForm.patchValue({
          title: event.title,
          description: event.description || '',
          category: event.category,
          city: event.city,
          startAt: formattedDate,
          price: event.price,
          capacity: event.capacity,
          imageUrl: event.imageUrl || ''
        });

        this.previewImage = event.imageUrl || '';
      },
      error: (err) => {
        console.error('❌ Erreur chargement événement:', err);
        alert('Erreur: Impossible de charger l\'événement');
        this.router.navigate(['/admin/events']);
      }
    });
  }

  ngOnDestroy(): void {
    if (this.autoSaveInterval) {
      clearInterval(this.autoSaveInterval);
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      
      // Vérifier la taille (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        this.uploadError = 'L\'image est trop grande (max 5MB)';
        this.selectedFile = null;
        return;
      }
      
      // Vérifier le type
      if (!file.type.startsWith('image/')) {
        this.uploadError = 'Le fichier doit être une image';
        this.selectedFile = null;
        return;
      }
      
      this.selectedFile = file;
      this.uploadError = null;
      this.uploadSuccess = false;
      
      // Prévisualisation locale
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.previewImage = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  uploadImage(): void {
    if (!this.selectedFile) return;

    this.uploading = true;
    this.uploadError = null;
    this.uploadSuccess = false;

    const formData = new FormData();
    formData.append('file', this.selectedFile);

    this.http.post<{ imageUrl: string; filename: string }>(`/api/v1/images/upload`, formData)
      .subscribe({
        next: (response) => {
          console.log('✅ Image uploadée:', response);
          
          // Transformer l'URL absolue en URL relative pour que le proxy fonctionne
          let imageUrl = response.imageUrl;
          if (imageUrl.startsWith('http://localhost:8080')) {
            imageUrl = imageUrl.replace('http://localhost:8080', '');
          }
          
          console.log('📝 Mise à jour du formulaire avec imageUrl:', imageUrl);
          this.eventForm.patchValue({ imageUrl: imageUrl });
          this.previewImage = imageUrl;
          this.uploading = false;
          this.uploadSuccess = true;
          this.selectedFile = null;
          console.log('✅ État mis à jour - uploading:', this.uploading, 'uploadSuccess:', this.uploadSuccess);
          
          // Réinitialiser l'input file
          if (this.fileInput) {
            this.fileInput.nativeElement.value = '';
          }
          
          // Masquer le message de succès après 3 secondes
          setTimeout(() => {
            this.uploadSuccess = false;
          }, 3000);
        },
        error: (err) => {
          console.error('❌ Erreur upload:', err);
          this.uploadError = 'Erreur lors de l\'upload de l\'image';
          this.uploading = false;
        }
      });
  }

  autoSave(): void {
    if (this.eventForm.dirty && !this.isEditMode) {
      this.autoSaveStatus = 'saving';
      localStorage.setItem('event_draft', JSON.stringify(this.eventForm.value));
      setTimeout(() => {
        this.autoSaveStatus = 'saved';
        this.lastSaved = new Date();
      }, 500);
    }
  }

  onSubmit(): void {
    if (this.eventForm.invalid) {
      this.eventForm.markAllAsTouched();
      return;
    }

    const formData = this.eventForm.value;
    const eventPayload = {
      title: formData.title,
      description: formData.description,
      category: formData.category,
      city: formData.city,
      startAt: formData.startAt,
      price: formData.price,
      capacity: formData.capacity,
      availableSeats: formData.capacity,
      imageUrl: formData.imageUrl || null,
      published: true
    };

    console.log('📤 Envoi événement:', eventPayload);

    if (this.isEditMode && this.eventId) {
      // UPDATE
      this.apiService.put(`/events/${this.eventId}`, eventPayload).subscribe({
        next: (response) => {
          console.log('✅ Événement modifié:', response);
          localStorage.removeItem('event_draft');
          this.router.navigate(['/admin/events']);
        },
        error: (err) => {
          console.error('❌ Erreur modification:', err);
          alert('Erreur lors de la modification de l\'événement');
        }
      });
    } else {
      // CREATE
      this.apiService.post('/events', eventPayload).subscribe({
        next: (response) => {
          console.log('✅ Événement créé:', response);
          localStorage.removeItem('event_draft');
          this.router.navigate(['/admin/events']);
        },
        error: (err) => {
          console.error('❌ Erreur création:', err);
          alert('Erreur lors de la création de l\'événement');
        }
      });
    }
  }

  duplicate(): void {
    if (this.isEditMode) {
      const values = { ...this.eventForm.value };
      values.title = values.title + ' (Copie)';
      localStorage.setItem('event_draft', JSON.stringify(values));
      this.router.navigate(['/admin/event-form']);
    }
  }

  goBack(): void {
    this.router.navigate(['/admin']);
  }

  // Getters pour les erreurs
  get title() { return this.eventForm.get('title'); }
  get description() { return this.eventForm.get('description'); }
  get category() { return this.eventForm.get('category'); }
  get city() { return this.eventForm.get('city'); }
  get startAt() { return this.eventForm.get('startAt'); }
  get price() { return this.eventForm.get('price'); }
  get capacity() { return this.eventForm.get('capacity'); }

  get previewData() {
    return this.eventForm.value;
  }
}
