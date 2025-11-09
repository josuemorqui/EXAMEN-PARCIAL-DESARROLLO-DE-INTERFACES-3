import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { OwnerService } from '../../../core/services/owner.service';

@Component({
  selector: 'app-owner-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="owner-form-container">
      <h2>👥 Registrar Nuevo Dueño</h2>
      
      <form [formGroup]="ownerForm" (ngSubmit)="onSubmit()">
        <!-- Información Personal -->
        <div class="form-section">
          <h3>Información Personal</h3>
          
          <div class="form-row">
            <div class="form-group">
              <label for="firstName">Nombres *</label>
              <input 
                id="firstName"
                type="text" 
                formControlName="firstName"
                placeholder="Juan Carlos"
                [class.error]="ownerForm.get('firstName')?.invalid && ownerForm.get('firstName')?.touched"
              >
              <div class="error-message" *ngIf="ownerForm.get('firstName')?.invalid && ownerForm.get('firstName')?.touched">
                <span *ngIf="ownerForm.get('firstName')?.errors?.['required']">Los nombres son obligatorios</span>
                <span *ngIf="ownerForm.get('firstName')?.errors?.['minlength']">Mínimo 2 caracteres</span>
              </div>
            </div>

            <div class="form-group">
              <label for="lastName">Apellidos *</label>
              <input 
                id="lastName"
                type="text" 
                formControlName="lastName"
                placeholder="Pérez García"
                [class.error]="ownerForm.get('lastName')?.invalid && ownerForm.get('lastName')?.touched"
              >
              <div class="error-message" *ngIf="ownerForm.get('lastName')?.invalid && ownerForm.get('lastName')?.touched">
                <span *ngIf="ownerForm.get('lastName')?.errors?.['required']">Los apellidos son obligatorios</span>
                <span *ngIf="ownerForm.get('lastName')?.errors?.['minlength']">Mínimo 2 caracteres</span>
              </div>
            </div>
          </div>

          <div class="form-group">
            <label for="dni">DNI *</label>
            <input 
              id="dni"
              type="text" 
              formControlName="dni"
              placeholder="12345678"
              maxlength="8"
              [class.error]="ownerForm.get('dni')?.invalid && ownerForm.get('dni')?.touched"
            >
            <div class="error-message" *ngIf="ownerForm.get('dni')?.invalid && ownerForm.get('dni')?.touched">
              <span *ngIf="ownerForm.get('dni')?.errors?.['required']">El DNI es obligatorio</span>
              <span *ngIf="ownerForm.get('dni')?.errors?.['pattern']">El DNI debe tener 8 dígitos</span>
            </div>
          </div>
        </div>

        <!-- Información de Contacto -->
        <div class="form-section">
          <h3>Información de Contacto</h3>
          
          <div class="form-row">
            <div class="form-group">
              <label for="phone">Teléfono *</label>
              <input 
                id="phone"
                type="tel" 
                formControlName="phone"
                placeholder="999888777"
                maxlength="9"
                [class.error]="ownerForm.get('phone')?.invalid && ownerForm.get('phone')?.touched"
              >
              <div class="error-message" *ngIf="ownerForm.get('phone')?.invalid && ownerForm.get('phone')?.touched">
                <span *ngIf="ownerForm.get('phone')?.errors?.['required']">El teléfono es obligatorio</span>
                <span *ngIf="ownerForm.get('phone')?.errors?.['pattern']">El teléfono debe tener 9 dígitos</span>
              </div>
            </div>

            <div class="form-group">
              <label for="email">Email *</label>
              <input 
                id="email"
                type="email" 
                formControlName="email"
                placeholder="ejemplo@correo.com"
                [class.error]="ownerForm.get('email')?.invalid && ownerForm.get('email')?.touched"
              >
              <div class="error-message" *ngIf="ownerForm.get('email')?.invalid && ownerForm.get('email')?.touched">
                <span *ngIf="ownerForm.get('email')?.errors?.['required']">El email es obligatorio</span>
                <span *ngIf="ownerForm.get('email')?.errors?.['email']">Email inválido</span>
              </div>
            </div>
          </div>

          <div class="form-group">
            <label for="address">Dirección *</label>
            <textarea 
              id="address"
              formControlName="address"
              rows="3"
              placeholder="Av. Principal 123, Distrito, Ciudad"
              [class.error]="ownerForm.get('address')?.invalid && ownerForm.get('address')?.touched"
            ></textarea>
            <div class="error-message" *ngIf="ownerForm.get('address')?.invalid && ownerForm.get('address')?.touched">
              <span *ngIf="ownerForm.get('address')?.errors?.['required']">La dirección es obligatoria</span>
              <span *ngIf="ownerForm.get('address')?.errors?.['minlength']">Mínimo 10 caracteres</span>
            </div>
          </div>
        </div>

        <!-- Resumen (solo si el formulario es válido) -->
        <div class="summary-section" *ngIf="ownerForm.valid">
          <h3>Resumen</h3>
          <div class="summary-content">
            <div class="summary-item">
              <span class="label">Nombre Completo:</span>
              <span class="value">{{ ownerForm.get('firstName')?.value }} {{ ownerForm.get('lastName')?.value }}</span>
            </div>
            <div class="summary-item">
              <span class="label">DNI:</span>
              <span class="value">{{ ownerForm.get('dni')?.value }}</span>
            </div>
            <div class="summary-item">
              <span class="label">Teléfono:</span>
              <span class="value">{{ ownerForm.get('phone')?.value }}</span>
            </div>
            <div class="summary-item">
              <span class="label">Email:</span>
              <span class="value">{{ ownerForm.get('email')?.value }}</span>
            </div>
          </div>
        </div>

        <!-- Botones -->
        <div class="form-actions">
          <button type="button" class="btn-secondary" (click)="onCancel()">
            Cancelar
          </button>
          <button type="submit" class="btn-primary" [disabled]="ownerForm.invalid">
            Registrar Dueño
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .owner-form-container {
      max-width: 800px;
      margin: 0 auto;
      padding: 20px;
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }

    h2 {
      margin-bottom: 24px;
      color: #333;
      font-size: 24px;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .form-section {
      margin-bottom: 32px;
      padding-bottom: 24px;
      border-bottom: 1px solid #e0e0e0;
    }

    .form-section:last-of-type {
      border-bottom: none;
    }

    h3 {
      margin-bottom: 16px;
      color: #555;
      font-size: 18px;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    .form-group {
      margin-bottom: 16px;
    }

    label {
      display: block;
      margin-bottom: 8px;
      color: #555;
      font-weight: 500;
      font-size: 14px;
    }

    input[type="text"],
    input[type="email"],
    input[type="tel"],
    textarea {
      width: 100%;
      padding: 10px 12px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 14px;
      font-family: inherit;
      transition: border-color 0.2s;
    }

    input:focus,
    textarea:focus {
      outline: none;
      border-color: #2196F3;
    }

    input.error,
    textarea.error {
      border-color: #f44336;
    }

    textarea {
      resize: vertical;
    }

    .error-message {
      margin-top: 4px;
      color: #f44336;
      font-size: 12px;
    }

    .summary-section {
      background: #E3F2FD;
      padding: 20px;
      border-radius: 8px;
      margin-bottom: 24px;
    }

    .summary-section h3 {
      margin-bottom: 16px;
      color: #2196F3;
    }

    .summary-content {
      display: grid;
      gap: 12px;
    }

    .summary-item {
      display: flex;
      justify-content: space-between;
      padding: 8px 0;
      border-bottom: 1px solid rgba(33, 150, 243, 0.2);
    }

    .summary-item:last-child {
      border-bottom: none;
    }

    .summary-item .label {
      font-weight: 600;
      color: #555;
    }

    .summary-item .value {
      color: #333;
    }

    .form-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      margin-top: 24px;
    }

    .btn-primary,
    .btn-secondary {
      padding: 12px 32px;
      border: none;
      border-radius: 4px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn-primary {
      background-color: #2196F3;
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background-color: #1976D2;
    }

    .btn-primary:disabled {
      background-color: #ccc;
      cursor: not-allowed;
    }

    .btn-secondary {
      background-color: #f5f5f5;
      color: #333;
    }

    .btn-secondary:hover {
      background-color: #e0e0e0;
    }

    @media (max-width: 768px) {
      .form-row {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class OwnerFormComponent implements OnInit {
  ownerForm!: FormGroup;

  constructor(
    private fb: FormBuilder,
    private ownerService: OwnerService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  private initializeForm(): void {
    this.ownerForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      dni: ['', [Validators.required, Validators.pattern(/^\d{8}$/)]],
      phone: ['', [Validators.required, Validators.pattern(/^\d{9}$/)]],
      email: ['', [Validators.required, Validators.email]],
      address: ['', [Validators.required, Validators.minLength(10)]]
    });
  }

  onSubmit(): void {
    if (this.ownerForm.valid) {
      const ownerData = {
        ...this.ownerForm.value,
        pets: []
      };

      this.ownerService.addOwner(ownerData);
      
      alert('Dueño registrado exitosamente');
      this.router.navigate(['/owners']);
    }
  }

  onCancel(): void {
    this.router.navigate(['/owners']);
  }
}