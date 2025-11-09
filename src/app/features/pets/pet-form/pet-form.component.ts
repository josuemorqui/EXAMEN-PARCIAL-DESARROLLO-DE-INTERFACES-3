import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { PetService } from '../../../core/services/pet.service';
import { OwnerService } from '../../../core/services/owner.service';
import { Owner } from '../../../core/models/owner.model';

@Component({
  selector: 'app-pet-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="pet-form-container">
      <h2>Registrar Nueva Mascota</h2>
      
      <form [formGroup]="petForm" (ngSubmit)="onSubmit()">
        <!-- Información de la Mascota -->
        <div class="form-section">
          <h3>Datos de la Mascota</h3>
          
          <div class="form-row">
            <div class="form-group">
              <label for="name">Nombre *</label>
              <input 
                id="name"
                type="text" 
                formControlName="name"
                placeholder="Ej: Max"
                [class.error]="petForm.get('name')?.invalid && petForm.get('name')?.touched"
              >
              <div class="error-message" *ngIf="petForm.get('name')?.invalid && petForm.get('name')?.touched">
                <span *ngIf="petForm.get('name')?.errors?.['required']">El nombre es obligatorio</span>
                <span *ngIf="petForm.get('name')?.errors?.['minlength']">Mínimo 2 caracteres</span>
              </div>
            </div>

            <div class="form-group">
              <label for="species">Especie *</label>
              <select id="species" formControlName="species">
                <option value="">Seleccionar...</option>
                <option value="perro">Perro</option>
                <option value="gato">Gato</option>
                <option value="ave">Ave</option>
                <option value="otro">Otro</option>
              </select>
              <div class="error-message" *ngIf="petForm.get('species')?.invalid && petForm.get('species')?.touched">
                <span>La especie es obligatoria</span>
              </div>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="breed">Raza *</label>
              <input 
                id="breed"
                type="text" 
                formControlName="breed"
                placeholder="Ej: Labrador"
                [class.error]="petForm.get('breed')?.invalid && petForm.get('breed')?.touched"
              >
              <div class="error-message" *ngIf="petForm.get('breed')?.invalid && petForm.get('breed')?.touched">
                <span>La raza es obligatoria</span>
              </div>
            </div>

            <div class="form-group">
              <label for="weight">Peso (kg) *</label>
              <input 
                id="weight"
                type="number" 
                formControlName="weight"
                placeholder="Ej: 25.5"
                step="0.1"
                min="0"
                [class.error]="petForm.get('weight')?.invalid && petForm.get('weight')?.touched"
              >
              <div class="error-message" *ngIf="petForm.get('weight')?.invalid && petForm.get('weight')?.touched">
                <span *ngIf="petForm.get('weight')?.errors?.['required']">El peso es obligatorio</span>
                <span *ngIf="petForm.get('weight')?.errors?.['min']">El peso debe ser mayor a 0</span>
              </div>
            </div>
          </div>

          <div class="form-group">
            <label for="birthDate">Fecha de Nacimiento *</label>
            <input 
              id="birthDate"
              type="date" 
              formControlName="birthDate"
              [max]="maxDate"
              [class.error]="petForm.get('birthDate')?.invalid && petForm.get('birthDate')?.touched"
            >
            <div class="error-message" *ngIf="petForm.get('birthDate')?.invalid && petForm.get('birthDate')?.touched">
              <span>La fecha de nacimiento es obligatoria</span>
            </div>
          </div>

          <div class="form-group">
            <label for="imageUrl">URL de Imagen (opcional)</label>
            <input 
              id="imageUrl"
              type="url" 
              formControlName="imageUrl"
              placeholder="https://ejemplo.com/imagen.jpg"
            >
          </div>
        </div>

        <!-- Información del Dueño -->
        <div class="form-section">
          <h3>Datos del Dueño</h3>
          
          <div class="form-group">
            <label>
              <input 
                type="checkbox" 
                [checked]="useExistingOwner"
                (change)="toggleOwnerMode()"
              >
              Usar dueño existente
            </label>
          </div>

          <div *ngIf="useExistingOwner">
            <div class="form-group">
              <label for="existingOwner">Seleccionar Dueño *</label>
              <select id="existingOwner" formControlName="ownerId">
                <option value="">Seleccionar...</option>
                <option *ngFor="let owner of owners" [value]="owner.id">
                  {{ owner.firstName }} {{ owner.lastName }} - {{ owner.dni }}
                </option>
              </select>
            </div>
          </div>

          <div *ngIf="!useExistingOwner" formGroupName="owner">
            <div class="form-row">
              <div class="form-group">
                <label for="firstName">Nombres *</label>
                <input 
                  id="firstName"
                  type="text" 
                  formControlName="firstName"
                  placeholder="Juan"
                >
              </div>

              <div class="form-group">
                <label for="lastName">Apellidos *</label>
                <input 
                  id="lastName"
                  type="text" 
                  formControlName="lastName"
                  placeholder="Pérez"
                >
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="dni">DNI *</label>
                <input 
                  id="dni"
                  type="text" 
                  formControlName="dni"
                  placeholder="12345678"
                  maxlength="8"
                >
              </div>

              <div class="form-group">
                <label for="phone">Teléfono *</label>
                <input 
                  id="phone"
                  type="tel" 
                  formControlName="phone"
                  placeholder="999888777"
                >
              </div>
            </div>

            <div class="form-group">
              <label for="email">Email *</label>
              <input 
                id="email"
                type="email" 
                formControlName="email"
                placeholder="juan@email.com"
              >
            </div>

            <div class="form-group">
              <label for="address">Dirección *</label>
              <input 
                id="address"
                type="text" 
                formControlName="address"
                placeholder="Av. Principal 123"
              >
            </div>
          </div>
        </div>

        <!-- Botones -->
        <div class="form-actions">
          <button type="button" class="btn-secondary" (click)="onCancel()">
            Cancelar
          </button>
          <button type="submit" class="btn-primary" [disabled]="petForm.invalid">
            Registrar
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .pet-form-container {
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
    input[type="url"],
    input[type="date"],
    input[type="number"],
    select {
      width: 100%;
      padding: 10px 12px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 14px;
      transition: border-color 0.2s;
    }

    input:focus,
    select:focus {
      outline: none;
      border-color: #4CAF50;
    }

    input.error,
    select.error {
      border-color: #f44336;
    }

    .error-message {
      margin-top: 4px;
      color: #f44336;
      font-size: 12px;
    }

    input[type="checkbox"] {
      width: auto;
      margin-right: 8px;
    }

    .form-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      margin-top: 24px;
    }

    .btn-primary,
    .btn-secondary {
      padding: 10px 24px;
      border: none;
      border-radius: 4px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn-primary {
      background-color: #4CAF50;
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background-color: #45a049;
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
export class PetFormComponent implements OnInit {
  petForm!: FormGroup;
  owners: Owner[] = [];
  useExistingOwner = true;
  maxDate: string;

  constructor(
    private fb: FormBuilder,
    private petService: PetService,
    private ownerService: OwnerService,
    private router: Router
  ) {
    const today = new Date();
    this.maxDate = today.toISOString().split('T')[0];
  }

  ngOnInit(): void {
    this.owners = this.ownerService.getAllOwners();
    this.initializeForm();
  }

  private initializeForm(): void {
    this.petForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      species: ['', Validators.required],
      breed: ['', Validators.required],
      weight: ['', [Validators.required, Validators.min(0.1)]],
      birthDate: ['', Validators.required],
      imageUrl: [''],
      ownerId: [''],
      owner: this.fb.group({
        firstName: ['', Validators.required],
        lastName: ['', Validators.required],
        dni: ['', [Validators.required, Validators.pattern(/^\d{8}$/)]],
        phone: ['', [Validators.required, Validators.pattern(/^\d{9}$/)]],
        email: ['', [Validators.required, Validators.email]],
        address: ['', Validators.required]
      })
    });

    this.updateOwnerValidators();
  }

  toggleOwnerMode(): void {
    this.useExistingOwner = !this.useExistingOwner;
    this.updateOwnerValidators();
  }

  private updateOwnerValidators(): void {
    if (this.useExistingOwner) {
      this.petForm.get('ownerId')?.enable();
      this.petForm.get('ownerId')?.setValidators([Validators.required]);
      this.petForm.get('owner')?.disable();
    } else {
      this.petForm.get('ownerId')?.disable();
      this.petForm.get('ownerId')?.clearValidators();
      this.petForm.get('owner')?.enable();
    }
    this.petForm.get('ownerId')?.updateValueAndValidity();
  }

  onSubmit(): void {
    if (this.petForm.valid) {
      const formValue = this.petForm.getRawValue();
      
      let ownerId = formValue.ownerId;
      
      // Si es nuevo dueño, crearlo primero
      if (!this.useExistingOwner) {
        const newOwner = this.ownerService.addOwner(formValue.owner);
        ownerId = newOwner.id;
      }

      // Crear la mascota
      const petData = {
        name: formValue.name,
        species: formValue.species,
        breed: formValue.breed,
        weight: formValue.weight,
        birthDate: new Date(formValue.birthDate),
        imageUrl: formValue.imageUrl,
        ownerId: ownerId
      };

      this.petService.addPet(petData);
      
      alert('Mascota registrada exitosamente');
      this.router.navigate(['/pets']);
    }
  }

  onCancel(): void {
    this.router.navigate(['/pets']);
  }
}