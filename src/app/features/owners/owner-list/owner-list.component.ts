import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { OwnerService } from '../../../core/services/owner.service';
import { PetService } from '../../../core/services/pet.service';
import { Owner } from '../../../core/models/owner.model';

@Component({
  selector: 'app-owner-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="owner-list-container">
      <header class="list-header">
        <div class="header-content">
          <h1>👥 Dueños Registrados</h1>
          <button class="btn-add" routerLink="/owners/new">
            <span class="icon">➕</span>
            <span>Nuevo Dueño</span>
          </button>
        </div>
      </header>

      <!-- Filtros y Búsqueda -->
      <div class="filters-section">
        <div class="search-box">
          <span class="search-icon">🔍</span>
          <input
            type="text"
            [(ngModel)]="searchTerm"
            (ngModelChange)="applyFilters()"
            placeholder="Buscar por nombre, DNI o email..."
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
      </div>

      <!-- Lista de Dueños -->
      <div class="owners-grid" *ngIf="filteredOwners.length > 0">
        <div *ngFor="let owner of filteredOwners" class="owner-card">
          <div class="owner-header">
            <div class="owner-avatar">
              <span class="avatar-icon">👤</span>
            </div>
            <div class="owner-info-header">
              <h3>{{ owner.firstName }} {{ owner.lastName }}</h3>
              <p class="owner-dni">DNI: {{ owner.dni }}</p>
            </div>
          </div>

          <div class="owner-body">
            <div class="owner-details">
              <div class="detail-item">
                <span class="label">📧 Email:</span>
                <span class="value">{{ owner.email }}</span>
              </div>
              <div class="detail-item">
                <span class="label">📱 Teléfono:</span>
                <span class="value">{{ owner.phone }}</span>
              </div>
              <div class="detail-item">
                <span class="label">📍 Dirección:</span>
                <span class="value">{{ owner.address }}</span>
              </div>
              <div class="detail-item">
                <span class="label">🐾 Mascotas:</span>
                <span class="value pets-count">{{ getPetCount(owner.id) }}</span>
              </div>
            </div>

            <!-- Mascotas del dueño -->
            <div class="pets-section" *ngIf="getOwnerPets(owner.id).length > 0">
              <h4>Mascotas:</h4>
              <div class="pets-list">
                <div 
                  *ngFor="let pet of getOwnerPets(owner.id)" 
                  class="pet-badge"
                >
                  <span class="pet-icon">{{ getSpeciesIcon(pet.species) }}</span>
                  <span class="pet-name">{{ pet.name }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="owner-actions">
            <button 
              class="btn-action view"
              title="Ver detalle"
            >
              👁️ Ver
            </button>
            <button 
              class="btn-action edit"
              title="Editar"
            >
              ✏️ Editar
            </button>
            <button 
              class="btn-action delete"
              (click)="confirmDelete(owner)"
              title="Eliminar"
            >
              🗑️ Eliminar
            </button>
          </div>
        </div>
      </div>

      <!-- Estado Vacío -->
      <div class="empty-state" *ngIf="filteredOwners.length === 0">
        <div class="empty-icon">🔍</div>
        <h3>No se encontraron dueños</h3>
        <p *ngIf="searchTerm">
          No hay resultados para "{{ searchTerm }}"
        </p>
        <p *ngIf="!searchTerm">
          Aún no hay dueños registrados en el sistema
        </p>
        <button class="btn-primary" routerLink="/owners/new">
          Registrar Primer Dueño
        </button>
      </div>

      <!-- Modal de Confirmación -->
      <div class="modal-overlay" *ngIf="showDeleteModal" (click)="cancelDelete()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>⚠️ Confirmar Eliminación</h3>
          </div>
          <div class="modal-body">
            <p>¿Estás seguro de que deseas eliminar a <strong>{{ ownerToDelete?.firstName }} {{ ownerToDelete?.lastName }}</strong>?</p>
            <p class="warning-text" *ngIf="getPetCount(ownerToDelete?.id || '') > 0">
              Este dueño tiene {{ getPetCount(ownerToDelete?.id || '') }} mascota(s) registrada(s). Deberás reasignarlas antes de eliminar.
            </p>
            <p class="warning-text" *ngIf="getPetCount(ownerToDelete?.id || '') === 0">
              Esta acción no se puede deshacer.
            </p>
          </div>
          <div class="modal-actions">
            <button class="btn-cancel" (click)="cancelDelete()">
              Cancelar
            </button>
            <button 
              class="btn-confirm" 
              (click)="deleteOwner()"
              [disabled]="getPetCount(ownerToDelete?.id || '') > 0"
            >
              Sí, Eliminar
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .owner-list-container {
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

    .owners-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 24px;
    }

    .owner-card {
      background: white;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      overflow: hidden;
      transition: all 0.3s;
    }

    .owner-card:hover {
      transform: translateY(-8px);
      box-shadow: 0 8px 24px rgba(0,0,0,0.15);
    }

    .owner-header {
      background: linear-gradient(135deg, #2196F3, #1976D2);
      padding: 24px;
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .owner-avatar {
      width: 64px;
      height: 64px;
      background: white;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 8px rgba(0,0,0,0.2);
    }

    .avatar-icon {
      font-size: 32px;
    }

    .owner-info-header {
      flex: 1;
    }

    .owner-info-header h3 {
      margin: 0 0 4px 0;
      font-size: 20px;
      color: white;
    }

    .owner-dni {
      margin: 0;
      color: rgba(255,255,255,0.9);
      font-size: 14px;
      font-weight: 600;
    }

    .owner-body {
      padding: 20px;
    }

    .owner-details {
      display: grid;
      gap: 12px;
      margin-bottom: 16px;
    }

    .detail-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 0;
      border-bottom: 1px solid #f0f0f0;
    }

    .detail-item:last-child {
      border-bottom: none;
    }

    .detail-item .label {
      color: #666;
      font-size: 14px;
      font-weight: 500;
    }

    .detail-item .value {
      color: #333;
      font-weight: 600;
      font-size: 14px;
      text-align: right;
    }

    .pets-count {
      background: #E3F2FD;
      color: #1976D2;
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 13px;
    }

    .pets-section {
      border-top: 2px solid #f0f0f0;
      padding-top: 16px;
      margin-top: 16px;
    }

    .pets-section h4 {
      margin: 0 0 12px 0;
      color: #666;
      font-size: 14px;
      font-weight: 600;
    }

    .pets-list {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .pet-badge {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      background: #F5F5F5;
      border-radius: 16px;
      font-size: 13px;
    }

    .pet-icon {
      font-size: 16px;
    }

    .pet-name {
      color: #333;
      font-weight: 600;
    }

    .owner-actions {
      display: flex;
      border-top: 1px solid #f0f0f0;
    }

    .btn-action {
      flex: 1;
      padding: 14px;
      border: none;
      background: white;
      color: #666;
      font-size: 14px;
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

    .btn-action.edit:hover {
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
      margin: 0 0 12px 0;
      color: #666;
      font-size: 16px;
      line-height: 1.5;
    }

    .warning-text {
      color: #f44336;
      font-weight: 600;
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
      background: #f44336;
      color: white;
    }

    .btn-confirm:hover:not(:disabled) {
      background: #d32f2f;
    }

    .btn-confirm:disabled {
      background: #ccc;
      cursor: not-allowed;
    }

    @media (max-width: 768px) {
      .header-content {
        flex-direction: column;
        align-items: stretch;
      }

      .owners-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class OwnerListComponent implements OnInit {
  owners: Owner[] = [];
  filteredOwners: Owner[] = [];
  searchTerm: string = '';
  showDeleteModal: boolean = false;
  ownerToDelete: Owner | null = null;

  constructor(
    private ownerService: OwnerService,
    private petService: PetService
  ) {}

  ngOnInit(): void {
    this.loadOwners();
  }

  private loadOwners(): void {
    this.owners = this.ownerService.getAllOwners();
    this.applyFilters();
  }

  applyFilters(): void {
    let filtered = [...this.owners];

    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(owner =>
        owner.firstName.toLowerCase().includes(term) ||
        owner.lastName.toLowerCase().includes(term) ||
        owner.dni.includes(term) ||
        owner.email.toLowerCase().includes(term)
      );
    }

    this.filteredOwners = filtered;
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.applyFilters();
  }

  getPetCount(ownerId: string): number {
    return this.petService.getPetsByOwner(ownerId).length;
  }

  getOwnerPets(ownerId: string) {
    return this.petService.getPetsByOwner(ownerId);
  }

  getSpeciesIcon(species: string): string {
    const icons: Record<string, string> = {
      'perro': '🐕',
      'gato': '🐈',
      'ave': '🦜',
      'otro': '🐾'
    };
    return icons[species] || '🐾';
  }

  confirmDelete(owner: Owner): void {
    this.ownerToDelete = owner;
    this.showDeleteModal = true;
  }

  cancelDelete(): void {
    this.ownerToDelete = null;
    this.showDeleteModal = false;
  }

  deleteOwner(): void {
    if (this.ownerToDelete && this.getPetCount(this.ownerToDelete.id) === 0) {
      const success = this.ownerService.deleteOwner(this.ownerToDelete.id);
      if (success) {
        this.loadOwners();
        this.showDeleteModal = false;
        this.ownerToDelete = null;
        alert('Dueño eliminado correctamente');
      } else {
        alert('Error al eliminar el dueño');
      }
    }
  }
}