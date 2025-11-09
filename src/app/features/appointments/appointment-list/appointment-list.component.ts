import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AppointmentService } from '../../../core/services/appointment.service';
import { PetService } from '../../../core/services/pet.service';
import { OwnerService } from '../../../core/services/owner.service';
import { Appointment, AppointmentStatus } from '../../../core/models/appointment.model';

@Component({
  selector: 'app-appointment-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="appointment-list-container">
      <header class="list-header">
        <div class="header-content">
          <h1>📅 Agenda de Citas</h1>
          <button class="btn-add" routerLink="/appointments/new">
            <span class="icon">➕</span>
            <span>Nueva Cita</span>
          </button>
        </div>
      </header>

      <!-- Filtros -->
      <div class="filters-section">
        <div class="search-box">
          <span class="search-icon">🔍</span>
          <input
            type="text"
            [(ngModel)]="searchTerm"
            (ngModelChange)="applyFilters()"
            placeholder="Buscar por mascota o dueño..."
            class="search-input"
          >
          <button 
            *ngIf="searchTerm" 
            class="clear-btn"
            (click)="clearSearch()"
          >
            ✕
          </button>
        </div>

        <div class="filter-buttons">
          <button 
            class="filter-btn"
            [class.active]="selectedStatus === 'all'"
            (click)="filterByStatus('all')"
          >
            Todas ({{ appointments.length }})
          </button>
          <button 
            class="filter-btn pendiente"
            [class.active]="selectedStatus === 'pendiente'"
            (click)="filterByStatus('pendiente')"
          >
            ⏳ Pendientes ({{ countByStatus('pendiente') }})
          </button>
          <button 
            class="filter-btn confirmada"
            [class.active]="selectedStatus === 'confirmada'"
            (click)="filterByStatus('confirmada')"
          >
            ✅ Confirmadas ({{ countByStatus('confirmada') }})
          </button>
          <button 
            class="filter-btn completada"
            [class.active]="selectedStatus === 'completada'"
            (click)="filterByStatus('completada')"
          >
            ✔️ Completadas ({{ countByStatus('completada') }})
          </button>
          <button 
            class="filter-btn cancelada"
            [class.active]="selectedStatus === 'cancelada'"
            (click)="filterByStatus('cancelada')"
          >
            ❌ Canceladas ({{ countByStatus('cancelada') }})
          </button>
        </div>
      </div>

      <!-- Lista de Citas -->
      <div class="appointments-list" *ngIf="filteredAppointments.length > 0">
        <div *ngFor="let appointment of filteredAppointments" class="appointment-card" [class]="'status-' + appointment.status">
          <div class="appointment-header">
            <div class="date-info">
              <div class="date">{{ formatDate(appointment.date) }}</div>
              <div class="time">{{ formatTime(appointment.time) }}</div>
            </div>
            <div class="status-badge" [class]="'badge-' + appointment.status">
              {{ getStatusLabel(appointment.status) }}
            </div>
          </div>

          <div class="appointment-body">
            <div class="patient-info">
              <h3>🐾 {{ getPetName(appointment.petId) }}</h3>
              <p class="owner-name">👤 {{ getOwnerName(appointment.ownerId) }}</p>
            </div>

            <div class="appointment-details">
              <div class="detail-row">
                <span class="label">Motivo:</span>
                <span class="value">{{ appointment.reason }}</span>
              </div>
              <div class="detail-row" *ngIf="appointment.notes">
                <span class="label">Notas:</span>
                <span class="value">{{ appointment.notes }}</span>
              </div>
              <div class="detail-row">
                <span class="label">Veterinario:</span>
                <span class="value">{{ getVeterinarianName(appointment.veterinarianId) }}</span>
              </div>
            </div>
          </div>

          <div class="appointment-actions">
            <button 
              class="btn-action view"
              title="Ver detalle"
            >
              👁️ Ver
            </button>
            <button 
              *ngIf="appointment.status === 'pendiente'"
              class="btn-action confirm"
              (click)="updateStatus(appointment, 'confirmada')"
              title="Confirmar"
            >
              ✅ Confirmar
            </button>
            <button 
              *ngIf="appointment.status === 'confirmada'"
              class="btn-action complete"
              (click)="updateStatus(appointment, 'completada')"
              title="Completar"
            >
              ✔️ Completar
            </button>
            <button 
              *ngIf="appointment.status !== 'cancelada' && appointment.status !== 'completada'"
              class="btn-action cancel"
              (click)="confirmCancel(appointment)"
              title="Cancelar"
            >
              ❌ Cancelar
            </button>
            <button 
              class="btn-action delete"
              (click)="confirmDelete(appointment)"
              title="Eliminar"
            >
              🗑️ Eliminar
            </button>
          </div>
        </div>
      </div>

      <!-- Estado Vacío -->
      <div class="empty-state" *ngIf="filteredAppointments.length === 0">
        <div class="empty-icon">📅</div>
        <h3>No hay citas</h3>
        <p *ngIf="searchTerm">
          No hay resultados para "{{ searchTerm }}"
        </p>
        <p *ngIf="!searchTerm && selectedStatus !== 'all'">
          No hay citas con el estado seleccionado
        </p>
        <p *ngIf="!searchTerm && selectedStatus === 'all'">
          Aún no hay citas agendadas
        </p>
        <button class="btn-primary" routerLink="/appointments/new">
          Agendar Primera Cita
        </button>
      </div>

      <!-- Modal de Confirmación -->
      <div class="modal-overlay" *ngIf="showModal" (click)="closeModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>{{ modalTitle }}</h3>
          </div>
          <div class="modal-body">
            <p>{{ modalMessage }}</p>
          </div>
          <div class="modal-actions">
            <button class="btn-cancel" (click)="closeModal()">
              Cancelar
            </button>
            <button class="btn-confirm" (click)="executeAction()">
              Confirmar
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .appointment-list-container {
      max-width: 1400px;
      margin: 0 auto;
      padding: 20px;
    }

    .list-header {
      margin-bottom: 30px;
    }

    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 16px;
    }

    .header-content h1 {
      font-size: 32px;
      color: #333;
      margin: 0;
    }

    .btn-add {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px 24px;
      background: linear-gradient(135deg, #2196F3, #1976D2);
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn-add:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(33, 150, 243, 0.3);
    }

    .btn-add .icon {
      font-size: 20px;
    }

    .filters-section {
      background: white;
      padding: 24px;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      margin-bottom: 30px;
    }

    .search-box {
      position: relative;
      margin-bottom: 20px;
    }

    .search-icon {
      position: absolute;
      left: 16px;
      top: 50%;
      transform: translateY(-50%);
      font-size: 20px;
      color: #999;
    }

    .search-input {
      width: 100%;
      padding: 14px 50px;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      font-size: 16px;
      transition: border-color 0.2s;
    }

    .search-input:focus {
      outline: none;
      border-color: #2196F3;
    }

    .clear-btn {
      position: absolute;
      right: 16px;
      top: 50%;
      transform: translateY(-50%);
      background: none;
      border: none;
      font-size: 20px;
      color: #999;
      cursor: pointer;
      padding: 4px 8px;
    }

    .clear-btn:hover {
      color: #333;
    }

    .filter-buttons {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }

    .filter-btn {
      padding: 10px 20px;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      background: white;
      color: #666;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }

    .filter-btn:hover {
      border-color: #2196F3;
      color: #2196F3;
    }

    .filter-btn.active {
      background: #2196F3;
      border-color: #2196F3;
      color: white;
    }

    .filter-btn.pendiente.active {
      background: #FF9800;
      border-color: #FF9800;
    }

    .filter-btn.confirmada.active {
      background: #2196F3;
      border-color: #2196F3;
    }

    .filter-btn.completada.active {
      background: #4CAF50;
      border-color: #4CAF50;
    }

    .filter-btn.cancelada.active {
      background: #f44336;
      border-color: #f44336;
    }

    .appointments-list {
      display: grid;
      gap: 20px;
    }

    .appointment-card {
      background: white;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      overflow: hidden;
      transition: all 0.3s;
      border-left: 4px solid #ccc;
    }

    .appointment-card.status-pendiente {
      border-left-color: #FF9800;
    }

    .appointment-card.status-confirmada {
      border-left-color: #2196F3;
    }

    .appointment-card.status-completada {
      border-left-color: #4CAF50;
    }

    .appointment-card.status-cancelada {
      border-left-color: #f44336;
      opacity: 0.7;
    }

    .appointment-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 4px 16px rgba(0,0,0,0.15);
    }

    .appointment-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px;
      background: #f8f9fa;
      border-bottom: 1px solid #e0e0e0;
    }

    .date-info {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .date {
      font-size: 18px;
      font-weight: 600;
      color: #333;
    }

    .time {
      font-size: 16px;
      color: #666;
      padding: 4px 12px;
      background: white;
      border-radius: 4px;
    }

    .status-badge {
      padding: 6px 16px;
      border-radius: 20px;
      font-size: 13px;
      font-weight: 600;
    }

    .badge-pendiente {
      background: #FFF3E0;
      color: #E65100;
    }

    .badge-confirmada {
      background: #E3F2FD;
      color: #0D47A1;
    }

    .badge-completada {
      background: #E8F5E9;
      color: #1B5E20;
    }

    .badge-cancelada {
      background: #FFEBEE;
      color: #B71C1C;
    }

    .appointment-body {
      padding: 20px;
    }

    .patient-info h3 {
      margin: 0 0 8px 0;
      font-size: 20px;
      color: #333;
    }

    .owner-name {
      margin: 0 0 16px 0;
      color: #666;
      font-size: 15px;
    }

    .appointment-details {
      display: grid;
      gap: 8px;
    }

    .detail-row {
      display: flex;
      gap: 8px;
      padding: 8px 0;
      border-bottom: 1px solid #f0f0f0;
    }

    .detail-row:last-child {
      border-bottom: none;
    }

    .detail-row .label {
      font-weight: 600;
      color: #666;
      min-width: 100px;
    }

    .detail-row .value {
      color: #333;
      flex: 1;
    }

    .appointment-actions {
      display: flex;
      border-top: 1px solid #f0f0f0;
    }

    .btn-action {
      flex: 1;
      padding: 14px;
      border: none;
      background: white;
      color: #666;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn-action:not(:last-child) {
      border-right: 1px solid #f0f0f0;
    }

    .btn-action:hover {
      background: #f5f5f5;
    }

    .btn-action.view:hover {
      background: #E3F2FD;
      color: #2196F3;
    }

    .btn-action.confirm:hover {
      background: #E3F2FD;
      color: #2196F3;
    }

    .btn-action.complete:hover {
      background: #E8F5E9;
      color: #4CAF50;
    }

    .btn-action.cancel:hover {
      background: #FFF3E0;
      color: #FF9800;
    }

    .btn-action.delete:hover {
      background: #FFEBEE;
      color: #f44336;
    }

    .empty-state {
      text-align: center;
      padding: 80px 20px;
      background: white;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }

    .empty-icon {
      font-size: 80px;
      margin-bottom: 20px;
    }

    .empty-state h3 {
      font-size: 24px;
      color: #333;
      margin-bottom: 12px;
    }

    .empty-state p {
      color: #666;
      font-size: 16px;
      margin-bottom: 24px;
    }

    .btn-primary {
      padding: 12px 32px;
      background: #2196F3;
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn-primary:hover {
      background: #1976D2;
    }

    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      padding: 20px;
    }

    .modal-content {
      background: white;
      border-radius: 12px;
      max-width: 500px;
      width: 100%;
      box-shadow: 0 8px 32px rgba(0,0,0,0.2);
    }

    .modal-header {
      padding: 24px;
      border-bottom: 1px solid #e0e0e0;
    }

    .modal-header h3 {
      margin: 0;
      font-size: 20px;
      color: #333;
    }

    .modal-body {
      padding: 24px;
    }

    .modal-body p {
      margin: 0;
      color: #666;
      font-size: 16px;
      line-height: 1.5;
    }

    .modal-actions {
      padding: 24px;
      border-top: 1px solid #e0e0e0;
      display: flex;
      justify-content: flex-end;
      gap: 12px;
    }

    .btn-cancel,
    .btn-confirm {
      padding: 10px 24px;
      border: none;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn-cancel {
      background: #f5f5f5;
      color: #666;
    }

    .btn-cancel:hover {
      background: #e0e0e0;
    }

    .btn-confirm {
      background: #2196F3;
      color: white;
    }

    .btn-confirm:hover {
      background: #1976D2;
    }

    @media (max-width: 768px) {
      .header-content {
        flex-direction: column;
        align-items: stretch;
      }

      .filter-buttons {
        flex-direction: column;
      }

      .filter-btn {
        width: 100%;
      }

      .date-info {
        flex-direction: column;
        align-items: flex-start;
        gap: 8px;
      }

      .appointment-actions {
        flex-wrap: wrap;
      }

      .btn-action {
        flex: 1 1 45%;
      }
    }
  `]
})
export class AppointmentListComponent implements OnInit {
  appointments: Appointment[] = [];
  filteredAppointments: Appointment[] = [];
  searchTerm: string = '';
  selectedStatus: string = 'all';
  showModal: boolean = false;
  modalTitle: string = '';
  modalMessage: string = '';
  pendingAction: (() => void) | null = null;

  constructor(
    private appointmentService: AppointmentService,
    private petService: PetService,
    private ownerService: OwnerService
  ) {}

  ngOnInit(): void {
    this.loadAppointments();
  }

  private loadAppointments(): void {
    this.appointments = this.appointmentService.getAllAppointments()
      .sort((a, b) => {
        const dateA = new Date(a.date).getTime();
        const dateB = new Date(b.date).getTime();
        if (dateA === dateB) {
          return a.time.localeCompare(b.time);
        }
        return dateB - dateA;
      });
    this.applyFilters();
  }

  applyFilters(): void {
    let filtered = [...this.appointments];

    if (this.selectedStatus !== 'all') {
      filtered = filtered.filter(apt => apt.status === this.selectedStatus);
    }

    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(apt => {
        const petName = this.getPetName(apt.petId).toLowerCase();
        const ownerName = this.getOwnerName(apt.ownerId).toLowerCase();
        return petName.includes(term) || ownerName.includes(term);
      });
    }

    this.filteredAppointments = filtered;
  }

  filterByStatus(status: string): void {
    this.selectedStatus = status;
    this.applyFilters();
  }

  countByStatus(status: AppointmentStatus): number {
    return this.appointments.filter(apt => apt.status === status).length;
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.applyFilters();
  }

  getPetName(petId: string): string {
    const pet = this.petService.getPetById(petId);
    return pet?.name || 'Desconocido';
  }

  getOwnerName(ownerId: string): string {
    const owner = this.ownerService.getOwnerById(ownerId);
    return owner ? `${owner.firstName} ${owner.lastName}` : 'Desconocido';
  }

  getVeterinarianName(vetId: string): string {
    const vets: Record<string, string> = {
      'VET-001': 'Dr. Carlos Ramírez',
      'VET-002': 'Dra. Ana Torres',
      'VET-003': 'Dr. Luis Mendoza'
    };
    return vets[vetId] || 'No asignado';
  }

  getStatusLabel(status: AppointmentStatus): string {
    const labels: Record<AppointmentStatus, string> = {
      'pendiente': 'Pendiente',
      'confirmada': 'Confirmada',
      'completada': 'Completada',
      'cancelada': 'Cancelada'
    };
    return labels[status];
  }

  formatDate(date: Date): string {
    const d = new Date(date);
    const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
  }

  formatTime(time: string): string {
    const [hours, minutes] = time.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
    return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
  }

  updateStatus(appointment: Appointment, newStatus: AppointmentStatus): void {
    this.appointmentService.updateAppointmentStatus(appointment.id, newStatus);
    this.loadAppointments();
    alert(`Cita ${this.getStatusLabel(newStatus).toLowerCase()} exitosamente`);
  }

  confirmCancel(appointment: Appointment): void {
    this.modalTitle = '⚠️ Cancelar Cita';
    this.modalMessage = `¿Estás seguro de que deseas cancelar la cita de ${this.getPetName(appointment.petId)}?`;
    this.pendingAction = () => this.updateStatus(appointment, 'cancelada');
    this.showModal = true;
  }

  confirmDelete(appointment: Appointment): void {
    this.modalTitle = '⚠️ Eliminar Cita';
    this.modalMessage = `¿Estás seguro de que deseas eliminar permanentemente la cita de ${this.getPetName(appointment.petId)}? Esta acción no se puede deshacer.`;
    this.pendingAction = () => this.deleteAppointment(appointment);
    this.showModal = true;
  }

  deleteAppointment(appointment: Appointment): void {
    const success = this.appointmentService.deleteAppointment(appointment.id);
    if (success) {
      this.loadAppointments();
      alert('Cita eliminada correctamente');
    } else {
      alert('Error al eliminar la cita');
    }
  }

  executeAction(): void {
    if (this.pendingAction) {
      this.pendingAction();
      this.closeModal();
    }
  }

  closeModal(): void {
    this.showModal = false;
    this.modalTitle = '';
    this.modalMessage = '';
    this.pendingAction = null;
  }
}