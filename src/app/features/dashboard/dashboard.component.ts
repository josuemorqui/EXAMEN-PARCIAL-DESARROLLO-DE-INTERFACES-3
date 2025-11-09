import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PetService } from '../../core/services/pet.service';
import { OwnerService } from '../../core/services/owner.service';
import { AppointmentService } from '../../core/services/appointment.service';
import { Appointment } from '../../core/models/appointment.model';
import { Pet } from '../../core/models/pet.model';
import { SpanishDatePipe } from '../../shared/pipes/spanish-date.pipe';
import { TimeFormatPipe } from '../../shared/pipes/time-format.pipe';
import { AppointmentStatusPipe } from '../../shared/pipes/appointment-status.pipe';
import { HighlightUpcomingDirective } from '../../shared/directives/highlight-upcoming.directive';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule, 
    RouterModule, 
    SpanishDatePipe, 
    TimeFormatPipe, 
    AppointmentStatusPipe,
    HighlightUpcomingDirective
  ],
  template: `
    <div class="dashboard-container">
      <header class="dashboard-header">
        <h1>🏥 Sistema de Gestión Veterinaria</h1>
        <p class="subtitle">Panel de Control</p>
      </header>

      <!-- Estadísticas Rápidas -->
      <div class="stats-grid">
        <div class="stat-card pets">
          <div class="stat-icon">🐾</div>
          <div class="stat-info">
            <h3>{{ totalPets }}</h3>
            <p>Mascotas Registradas</p>
          </div>
        </div>

        <div class="stat-card owners">
          <div class="stat-icon">👥</div>
          <div class="stat-info">
            <h3>{{ totalOwners }}</h3>
            <p>Dueños Registrados</p>
          </div>
        </div>

        <div class="stat-card appointments">
          <div class="stat-icon">📅</div>
          <div class="stat-info">
            <h3>{{ upcomingAppointments.length }}</h3>
            <p>Citas Próximas</p>
          </div>
        </div>

        <div class="stat-card today">
          <div class="stat-icon">🕐</div>
          <div class="stat-info">
            <h3>{{ todayAppointments.length }}</h3>
            <p>Citas Hoy</p>
          </div>
        </div>
      </div>

      <!-- Acciones Rápidas -->
      <section class="quick-actions">
        <h2>Acciones Rápidas</h2>
        <div class="actions-grid">
          <!-- ✅ RUTAS CORREGIDAS -->
          <button class="action-btn primary" routerLink="/admin/pets/new">
            <span class="action-icon">➕</span>
            <span class="action-text">Registrar Mascota</span>
          </button>
          
          <button class="action-btn secondary" routerLink="/admin/appointments/new">
            <span class="action-icon">📅</span>
            <span class="action-text">Agendar Cita</span>
          </button>
          
          <button class="action-btn tertiary" routerLink="/admin/pets">
            <span class="action-icon">🔍</span>
            <span class="action-text">Ver Mascotas</span>
          </button>
          
          <button class="action-btn quaternary" routerLink="/admin/appointments">
            <span class="action-icon">📋</span>
            <span class="action-text">Ver Agenda</span>
          </button>
        </div>
      </section>

      <!-- Citas de Hoy -->
      <section class="today-section" *ngIf="todayAppointments.length > 0">
        <h2>Citas de Hoy</h2>
        <div class="appointments-list">
          <div 
            *ngFor="let appointment of todayAppointments"
            class="appointment-card"
            [appHighlightUpcoming]="appointment.date"
            [appointmentTime]="appointment.time"
          >
            <div class="appointment-time">
              <span class="time">{{ appointment.time | timeFormat:'12h' }}</span>
            </div>
            <div class="appointment-details">
              <h4>{{ getPetName(appointment.petId) }}</h4>
              <p class="owner-name">{{ getOwnerName(appointment.ownerId) }}</p>
              <p class="reason">{{ appointment.reason }}</p>
            </div>
            <div class="appointment-status">
              <span class="status-badge" [class]="'status-' + appointment.status">
                {{ appointment.status | appointmentStatus }}
              </span>
            </div>
          </div>
        </div>
      </section>

      <!-- Próximas Citas -->
      <section class="upcoming-section">
        <h2>Próximas Citas</h2>
        <div class="appointments-list" *ngIf="upcomingAppointments.length > 0">
          <div 
            *ngFor="let appointment of upcomingAppointments.slice(0, 5)"
            class="appointment-card"
            [appHighlightUpcoming]="appointment.date"
            [appointmentTime]="appointment.time"
          >
            <div class="appointment-date">
              <span class="date">{{ appointment.date | spanishDate:'short' }}</span>
              <span class="time">{{ appointment.time | timeFormat:'12h' }}</span>
            </div>
            <div class="appointment-details">
              <h4>{{ getPetName(appointment.petId) }}</h4>
              <p class="owner-name">{{ getOwnerName(appointment.ownerId) }}</p>
              <p class="reason">{{ appointment.reason }}</p>
            </div>
            <div class="appointment-status">
              <span class="status-badge" [class]="'status-' + appointment.status">
                {{ appointment.status | appointmentStatus }}
              </span>
            </div>
          </div>
        </div>
        <div class="empty-state" *ngIf="upcomingAppointments.length === 0">
          <p>📅 No hay citas programadas</p>
          <button class="btn-primary" routerLink="/admin/appointments/new">
            Agendar Primera Cita
          </button>
        </div>
      </section>

      <!-- Mascotas Recientes -->
      <section class="recent-pets">
        <h2>Mascotas Registradas Recientemente</h2>
        <div class="pets-grid" *ngIf="recentPets.length > 0">
          <div *ngFor="let pet of recentPets.slice(0, 4)" class="pet-card">
            <div class="pet-image">
              <img [src]="pet.imageUrl || 'https://via.placeholder.com/100?text=' + pet.species" 
                   [alt]="pet.name">
            </div>
            <div class="pet-info">
              <h4>{{ pet.name }}</h4>
              <p>{{ pet.species | titlecase }} - {{ pet.breed }}</p>
              <span class="pet-age">{{ getAge(pet.birthDate) }}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .dashboard-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px;
    }

    .dashboard-header {
      text-align: center;
      margin-bottom: 40px;
    }

    .dashboard-header h1 {
      font-size: 32px;
      color: #333;
      margin-bottom: 8px;
    }

    .subtitle {
      color: #666;
      font-size: 16px;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
      margin-bottom: 40px;
    }

    .stat-card {
      background: white;
      padding: 24px;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      display: flex;
      align-items: center;
      gap: 16px;
      transition: transform 0.2s;
    }

    .stat-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }

    .stat-card.pets { border-left: 4px solid #4CAF50; }
    .stat-card.owners { border-left: 4px solid #2196F3; }
    .stat-card.appointments { border-left: 4px solid #FF9800; }
    .stat-card.today { border-left: 4px solid #9C27B0; }

    .stat-icon {
      font-size: 48px;
    }

    .stat-info h3 {
      font-size: 36px;
      color: #333;
      margin: 0 0 4px 0;
    }

    .stat-info p {
      color: #666;
      margin: 0;
      font-size: 14px;
    }

    .quick-actions {
      margin-bottom: 40px;
    }

    .quick-actions h2 {
      font-size: 24px;
      color: #333;
      margin-bottom: 20px;
    }

    .actions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
    }

    .action-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      padding: 24px;
      border: none;
      border-radius: 12px;
      cursor: pointer;
      transition: all 0.2s;
      font-size: 16px;
      font-weight: 600;
    }

    .action-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }

    .action-btn.primary {
      background: linear-gradient(135deg, #4CAF50, #45a049);
      color: white;
    }

    .action-btn.secondary {
      background: linear-gradient(135deg, #2196F3, #1976D2);
      color: white;
    }

    .action-btn.tertiary {
      background: linear-gradient(135deg, #FF9800, #F57C00);
      color: white;
    }

    .action-btn.quaternary {
      background: linear-gradient(135deg, #9C27B0, #7B1FA2);
      color: white;
    }

    .action-icon {
      font-size: 32px;
    }

    .today-section,
    .upcoming-section,
    .recent-pets {
      margin-bottom: 40px;
    }

    .today-section h2,
    .upcoming-section h2,
    .recent-pets h2 {
      font-size: 24px;
      color: #333;
      margin-bottom: 20px;
    }

    .appointments-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .appointment-card {
      background: white;
      padding: 20px;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      display: grid;
      grid-template-columns: auto 1fr auto;
      gap: 20px;
      align-items: center;
      transition: all 0.2s;
    }

    .appointment-card:hover {
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }

    .appointment-time,
    .appointment-date {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 12px;
      background: #f5f5f5;
      border-radius: 8px;
      min-width: 100px;
    }

    .appointment-time .time,
    .appointment-date .time {
      font-size: 18px;
      font-weight: 600;
      color: #333;
    }

    .appointment-date .date {
      font-size: 14px;
      color: #666;
      margin-bottom: 4px;
    }

    .appointment-details h4 {
      margin: 0 0 4px 0;
      color: #333;
      font-size: 18px;
    }

    .owner-name {
      color: #666;
      font-size: 14px;
      margin: 0 0 8px 0;
    }

    .reason {
      color: #888;
      font-size: 14px;
      margin: 0;
    }

    .status-badge {
      padding: 6px 16px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
    }

    .status-pendiente {
      background: #FFF3E0;
      color: #E65100;
    }

    .status-confirmada {
      background: #E3F2FD;
      color: #0D47A1;
    }

    .status-completada {
      background: #E8F5E9;
      color: #1B5E20;
    }

    .status-cancelada {
      background: #FFEBEE;
      color: #B71C1C;
    }

    .pets-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
      gap: 20px;
    }

    .pet-card {
      background: white;
      padding: 20px;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      display: flex;
      gap: 16px;
      align-items: center;
      transition: transform 0.2s;
    }

    .pet-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }

    .pet-image img {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      object-fit: cover;
    }

    .pet-info h4 {
      margin: 0 0 4px 0;
      color: #333;
      font-size: 18px;
    }

    .pet-info p {
      margin: 0 0 8px 0;
      color: #666;
      font-size: 14px;
    }

    .pet-age {
      display: inline-block;
      padding: 4px 12px;
      background: #E3F2FD;
      color: #1976D2;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 600;
    }

    .empty-state {
      text-align: center;
      padding: 60px 20px;
      background: white;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }

    .empty-state p {
      font-size: 18px;
      color: #666;
      margin-bottom: 20px;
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
      transition: background 0.2s;
    }

    .btn-primary:hover {
      background: #1976D2;
    }

    @media (max-width: 768px) {
      .stats-grid {
        grid-template-columns: 1fr;
      }

      .appointment-card {
        grid-template-columns: 1fr;
        text-align: center;
      }

      .pets-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  totalPets = 0;
  totalOwners = 0;
  upcomingAppointments: Appointment[] = [];
  todayAppointments: Appointment[] = [];
  recentPets: Pet[] = [];

  constructor(
    private petService: PetService,
    private ownerService: OwnerService,
    private appointmentService: AppointmentService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  private loadDashboardData(): void {
    this.totalPets = this.petService.getAllPets().length;
    this.totalOwners = this.ownerService.getAllOwners().length;
    this.upcomingAppointments = this.appointmentService.getUpcomingAppointments();
    
    const today = new Date();
    this.todayAppointments = this.appointmentService.getAppointmentsByDate(today);
    
    this.recentPets = this.petService.getAllPets()
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 4);
  }

  getPetName(petId: string): string {
    const pet = this.petService.getPetById(petId);
    return pet?.name || 'Desconocido';
  }

  getOwnerName(ownerId: string): string {
    const owner = this.ownerService.getOwnerById(ownerId);
    return owner ? `${owner.firstName} ${owner.lastName}` : 'Desconocido';
  }

  getAge(birthDate: Date): string {
    const birth = new Date(birthDate);
    const today = new Date();
    let years = today.getFullYear() - birth.getFullYear();
    let months = today.getMonth() - birth.getMonth();
    
    if (months < 0) {
      years--;
      months += 12;
    }
    
    if (years === 0) {
      return months === 1 ? '1 mes' : `${months} meses`;
    } else {
      return years === 1 ? '1 año' : `${years} años`;
    }
  }
}