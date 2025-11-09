import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Pet } from '../../../core/models/pet.model';
import { Owner } from '../../../core/models/owner.model';
import { PetService } from '../../../core/services/pet.service';
import { OwnerService } from '../../../core/services/owner.service';
import { AppointmentService } from '../../../core/services/appointment.service';

@Component({
  selector: 'app-appointment-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="appointment-form-container">
      <h2>Agendar Nueva Cita</h2>
      
      <form [formGroup]="appointmentForm" (ngSubmit)="onSubmit()">
        <!-- Selección de Mascota y Dueño -->
        <div class="form-section">
          <h3>Información del Paciente</h3>
          
          <div class="form-group">
            <label for="ownerId">Dueño *</label>
            <select 
              id="ownerId" 
              formControlName="ownerId"
              (change)="onOwnerChange()"
            >
              <option value="">Seleccionar dueño...</option>
              <option *ngFor="let owner of owners" [value]="owner.id">
                {{ owner.firstName }} {{ owner.lastName }} - {{ owner.dni }}
              </option>
            </select>
            <div class="error-message" *ngIf="appointmentForm.get('ownerId')?.invalid && appointmentForm.get('ownerId')?.touched">
              <span>Debe seleccionar un dueño</span>
            </div>
          </div>

          <div class="form-group">
            <label for="petId">Mascota *</label>
            <select 
              id="petId" 
              formControlName="petId"
              [disabled]="!selectedOwnerId || ownerPets.length === 0"
            >
              <option value="">Seleccionar mascota...</option>
              <option *ngFor="let pet of ownerPets" [value]="pet.id">
                {{ pet.name }} - {{ pet.species }} ({{ pet.breed }})
              </option>
            </select>
            <div class="info-message" *ngIf="selectedOwnerId && ownerPets.length === 0">
              Este dueño no tiene mascotas registradas
            </div>
            <div class="error-message" *ngIf="appointmentForm.get('petId')?.invalid && appointmentForm.get('petId')?.touched">
              <span>Debe seleccionar una mascota</span>
            </div>
          </div>
        </div>

        <!-- Información de la Cita -->
        <div class="form-section">
          <h3>Detalles de la Cita</h3>
          
          <div class="form-row">
            <div class="form-group">
              <label for="date">Fecha *</label>
              <input 
                id="date"
                type="date" 
                formControlName="date"
                [min]="minDate"
                (change)="onDateChange()"
              >
              <div class="error-message" *ngIf="appointmentForm.get('date')?.invalid && appointmentForm.get('date')?.touched">
                <span>La fecha es obligatoria</span>
              </div>
            </div>

            <div class="form-group">
              <label for="time">Hora *</label>
              <select 
                id="time" 
                formControlName="time"
                [disabled]="!appointmentForm.get('date')?.value"
              >
                <option value="">Seleccionar hora...</option>
                <option *ngFor="let slot of availableTimeSlots" [value]="slot">
                  {{ slot }}
                </option>
              </select>
              <div class="info-message" *ngIf="appointmentForm.get('date')?.value && availableTimeSlots.length === 0">
                No hay horarios disponibles para esta fecha
              </div>
              <div class="error-message" *ngIf="appointmentForm.get('time')?.invalid && appointmentForm.get('time')?.touched">
                <span>Debe seleccionar una hora</span>
              </div>
            </div>
          </div>

          <div class="form-group">
            <label for="veterinarianId">Veterinario *</label>
            <select id="veterinarianId" formControlName="veterinarianId" (change)="onVeterinarianChange()">
              <option value="">Seleccionar veterinario...</option>
              <option value="VET-001">Dr. Carlos Ramírez - Medicina General</option>
              <option value="VET-002">Dra. Ana Torres - Cirugía</option>
              <option value="VET-003">Dr. Luis Mendoza - Dermatología</option>
            </select>
            <div class="error-message" *ngIf="appointmentForm.get('veterinarianId')?.invalid && appointmentForm.get('veterinarianId')?.touched">
              <span>Debe seleccionar un veterinario</span>
            </div>
          </div>

          <div class="form-group">
            <label for="reason">Motivo de la Consulta *</label>
            <textarea 
              id="reason"
              formControlName="reason"
              rows="4"
              placeholder="Describa el motivo de la consulta..."
            ></textarea>
            <div class="error-message" *ngIf="appointmentForm.get('reason')?.invalid && appointmentForm.get('reason')?.touched">
              <span *ngIf="appointmentForm.get('reason')?.errors?.['required']">El motivo es obligatorio</span>
              <span *ngIf="appointmentForm.get('reason')?.errors?.['minlength']">Mínimo 10 caracteres</span>
            </div>
          </div>

          <div class="form-group">
            <label for="notes">Notas Adicionales (opcional)</label>
            <textarea 
              id="notes"
              formControlName="notes"
              rows="3"
              placeholder="Información adicional..."
            ></textarea>
          </div>
        </div>

        <!-- Resumen -->
        <div class="summary-section" *ngIf="appointmentForm.valid">
          <h3>Resumen de la Cita</h3>
          <div class="summary-content">
            <div class="summary-item">
              <span class="label">Paciente:</span>
              <span class="value">{{ getSelectedPetName() }}</span>
            </div>
            <div class="summary-item">
              <span class="label">Dueño:</span>
              <span class="value">{{ getSelectedOwnerName() }}</span>
            </div>
            <div class="summary-item">
              <span class="label">Fecha:</span>
              <span class="value">{{ appointmentForm.get('date')?.value }}</span>
            </div>
            <div class="summary-item">
              <span class="label">Hora:</span>
              <span class="value">{{ appointmentForm.get('time')?.value }}</span>
            </div>
          </div>
        </div>

        <!-- Botones -->
        <div class="form-actions">
          <button type="button" class="btn-secondary" (click)="onCancel()">
            Cancelar
          </button>
          <button type="submit" class="btn-primary" [disabled]="appointmentForm.invalid">
            Agendar Cita
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .appointment-form-container {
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

    input[type="date"],
    select,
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
    select:focus,
    textarea:focus {
      outline: none;
      border-color: #2196F3;
    }

    textarea {
      resize: vertical;
    }

    select:disabled {
      background-color: #f5f5f5;
      cursor: not-allowed;
    }

    .error-message {
      margin-top: 4px;
      color: #f44336;
      font-size: 12px;
    }

    .info-message {
      margin-top: 4px;
      color: #ff9800;
      font-size: 12px;
    }

    .summary-section {
      background: #f5f9ff;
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
      border-bottom: 1px solid #e0e0e0;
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
export class AppointmentFormComponent implements OnInit {
  appointmentForm!: FormGroup;
  owners: Owner[] = [];
  ownerPets: Pet[] = [];
  availableTimeSlots: string[] = [];
  selectedOwnerId: string = '';
  minDate: string;

  constructor(
    private fb: FormBuilder,
    private petService: PetService,
    private ownerService: OwnerService,
    private appointmentService: AppointmentService,
    private router: Router
  ) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    this.minDate = tomorrow.toISOString().split('T')[0];
  }

  ngOnInit(): void {
    this.owners = this.ownerService.getAllOwners();
    this.initializeForm();
  }

  private initializeForm(): void {
    this.appointmentForm = this.fb.group({
      ownerId: ['', Validators.required],
      petId: ['', Validators.required],
      veterinarianId: ['', Validators.required],
      date: ['', Validators.required],
      time: ['', Validators.required],
      reason: ['', [Validators.required, Validators.minLength(10)]],
      notes: ['']
    });
  }

  onOwnerChange(): void {
    const ownerId = this.appointmentForm.get('ownerId')?.value;
    this.selectedOwnerId = ownerId;
    
    if (ownerId) {
      this.ownerPets = this.petService.getPetsByOwner(ownerId);
      this.appointmentForm.patchValue({ petId: '' });
    } else {
      this.ownerPets = [];
    }
  }

  onVeterinarianChange(): void {
    this.loadAvailableTimeSlots();
  }

  onDateChange(): void {
    this.loadAvailableTimeSlots();
    this.appointmentForm.patchValue({ time: '' });
  }

  private loadAvailableTimeSlots(): void {
    const date = this.appointmentForm.get('date')?.value;
    const veterinarianId = this.appointmentForm.get('veterinarianId')?.value;

    if (date && veterinarianId) {
      const selectedDate = new Date(date);
      this.availableTimeSlots = this.appointmentService.getAvailableTimeSlots(
        veterinarianId,
        selectedDate
      );
    } else {
      this.availableTimeSlots = [];
    }
  }

  getSelectedPetName(): string {
    const petId = this.appointmentForm.get('petId')?.value;
    const pet = this.ownerPets.find(p => p.id === petId);
    return pet ? `${pet.name} (${pet.species})` : '-';
  }

  getSelectedOwnerName(): string {
    const ownerId = this.appointmentForm.get('ownerId')?.value;
    const owner = this.owners.find(o => o.id === ownerId);
    return owner ? `${owner.firstName} ${owner.lastName}` : '-';
  }

  onSubmit(): void {
    if (this.appointmentForm.valid) {
      const formValue = this.appointmentForm.value;
      const appointmentData = {
        ...formValue,
        date: new Date(formValue.date),
        status: 'pendiente' as const
      };

      this.appointmentService.addAppointment(appointmentData);
      
      alert('Cita agendada exitosamente');
      this.router.navigate(['/dashboard']);
    }
  }

  onCancel(): void {
    this.router.navigate(['/dashboard']);
  }
}