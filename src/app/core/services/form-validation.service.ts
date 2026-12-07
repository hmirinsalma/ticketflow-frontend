import { Injectable } from '@angular/core';
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

@Injectable({
  providedIn: 'root'
})
export class FormValidationService {

  /**
   * Validateur pour numéro de carte bancaire (Luhn algorithm)
   */
  static cardNumberValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) return null;
      
      const value = control.value.replace(/\s/g, '');
      if (!/^\d{16}$/.test(value)) {
        return { invalidCard: true };
      }

      // Algorithme de Luhn
      let sum = 0;
      let isEven = false;
      
      for (let i = value.length - 1; i >= 0; i--) {
        let digit = parseInt(value[i]);
        
        if (isEven) {
          digit *= 2;
          if (digit > 9) digit -= 9;
        }
        
        sum += digit;
        isEven = !isEven;
      }
      
      return sum % 10 === 0 ? null : { invalidCard: true };
    };
  }

  /**
   * Validateur pour date d'expiration carte (MM/YY)
   */
  static expiryDateValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) return null;
      
      const match = control.value.match(/^(0[1-9]|1[0-2])\/(\d{2})$/);
      if (!match) {
        return { invalidExpiry: true };
      }
      
      const month = parseInt(match[1]);
      const year = parseInt('20' + match[2]);
      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth() + 1;
      
      if (year < currentYear || (year === currentYear && month < currentMonth)) {
        return { expiredCard: true };
      }
      
      return null;
    };
  }

  /**
   * Validateur pour email
   */
  static emailValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) return null;
      
      const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      return emailPattern.test(control.value) ? null : { invalidEmail: true };
    };
  }

  /**
   * Validateur pour téléphone marocain
   */
  static phoneValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) return null;
      
      const phonePattern = /^(0[567]\d{8}|(\+212|00212)[567]\d{8})$/;
      return phonePattern.test(control.value.replace(/\s/g, '')) ? null : { invalidPhone: true };
    };
  }

  /**
   * Validateur pour mot de passe fort
   */
  static strongPasswordValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) return null;
      
      const errors: any = {};
      
      if (control.value.length < 8) {
        errors.minLength = true;
      }
      
      if (!/[A-Z]/.test(control.value)) {
        errors.requiresUppercase = true;
      }
      
      if (!/[a-z]/.test(control.value)) {
        errors.requiresLowercase = true;
      }
      
      if (!/\d/.test(control.value)) {
        errors.requiresNumber = true;
      }
      
      if (!/[@$!%*?&]/.test(control.value)) {
        errors.requiresSpecialChar = true;
      }
      
      return Object.keys(errors).length > 0 ? errors : null;
    };
  }

  /**
   * Messages d'erreur pour affichage
   */
  static getErrorMessage(control: AbstractControl, fieldName: string = 'Ce champ'): string {
    if (control.hasError('required')) {
      return `${fieldName} est requis`;
    }
    if (control.hasError('email') || control.hasError('invalidEmail')) {
      return 'Email invalide';
    }
    if (control.hasError('minlength')) {
      const minLength = control.errors?.['minlength'].requiredLength;
      return `Minimum ${minLength} caractères`;
    }
    if (control.hasError('maxlength')) {
      const maxLength = control.errors?.['maxlength'].requiredLength;
      return `Maximum ${maxLength} caractères`;
    }
    if (control.hasError('min')) {
      const min = control.errors?.['min'].min;
      return `Minimum ${min}`;
    }
    if (control.hasError('max')) {
      const max = control.errors?.['max'].max;
      return `Maximum ${max}`;
    }
    if (control.hasError('invalidCard')) {
      return 'Numéro de carte invalide';
    }
    if (control.hasError('invalidExpiry')) {
      return 'Format: MM/YY';
    }
    if (control.hasError('expiredCard')) {
      return 'Carte expirée';
    }
    if (control.hasError('invalidPhone')) {
      return 'Numéro de téléphone invalide';
    }
    if (control.hasError('minLength')) {
      return 'Au moins 8 caractères';
    }
    if (control.hasError('requiresUppercase')) {
      return 'Au moins une majuscule';
    }
    if (control.hasError('requiresLowercase')) {
      return 'Au moins une minuscule';
    }
    if (control.hasError('requiresNumber')) {
      return 'Au moins un chiffre';
    }
    if (control.hasError('requiresSpecialChar')) {
      return 'Au moins un caractère spécial (@$!%*?&)';
    }
    
    return 'Champ invalide';
  }
}
