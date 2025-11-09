import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PetService } from '../../../core/services/pet.service';
import { OwnerService } from '../../../core/services/owner.service';
import { Pet } from '../../../core/models/pet.model';
import { PetAgePipe } from '../../../shared/pipes/pet-age.pipe';
import { SpeciesIconPipe } from '../../../shared/pipes/species-icon.pipe';

@Component({
  selector: 'app-pet-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    PetAgePipe,
    SpeciesIconPipe
  ],
  template: `
    <div class="pet-list-container">
      <header class="list-header">
        <div class="header-content">
          <h1>🐾 Mascotas Registradas</h1>
          <button class="btn-add" routerLink="/pets/new">
            <span class="icon">➕</span>
            <span>Nueva Mascota</span>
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
            placeholder="Buscar por nombre, raza o especie..."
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
            [class.active]="selectedSpecies === 'all'"
            (click)="filterBySpecies('all')"
          >
            Todas ({{ pets.length }})
          </button>
          <button 
            class="filter-btn dog"
            [class.active]="selectedSpecies === 'perro'"
            (click)="filterBySpecies('perro')"
          >
            🐕 Perros ({{ countBySpecies('perro') }})
          </button>
          <button 
            class="filter-btn cat"
            [class.active]="selectedSpecies === 'gato'"
            (click)="filterBySpecies('gato')"
          >
            🐈 Gatos ({{ countBySpecies('gato') }})
          </button>
          <button 
            class="filter-btn bird"
            [class.active]="selectedSpecies === 'ave'"
            (click)="filterBySpecies('ave')"
          >
            🦜 Aves ({{ countBySpecies('ave') }})
          </button>
          <button 
            class="filter-btn other"
            [class.active]="selectedSpecies === 'otro'"
            (click)="filterBySpecies('otro')"
          >
            🐾 Otros ({{ countBySpecies('otro') }})
          </button>
        </div>
      </div>

      <!-- Lista de Mascotas -->
      <div class="pets-grid" *ngIf="filteredPets.length > 0">
        <div *ngFor="let pet of filteredPets" class="pet-card">
          <div class="pet-header">
            <div class="pet-image">
              <img 
                [src]="pet.imageUrl || getDefaultImage(pet.species)" 
                [alt]="pet.name"
                (error)="onImageError($event, pet.species)"
              >
            </div>
            <div class="pet-badge">
              <span class="species-icon">{{ pet.species | speciesIcon }}</span>
            </div>
          </div>

          <div class="pet-body">
            <h3>{{ pet.name }}</h3>
            <p class="pet-breed">{{ pet.breed }}</p>
            
            <div class="pet-details">
              <div class="detail-item">
                <span class="label">Especie:</span>
                <span class="value">{{ pet.species | titlecase }}</span>
              </div>
              <div class="detail-item">
                <span class="label">Edad:</span>
                <span class="value">{{ pet.birthDate | petAge }}</span>
              </div>
              <div class="detail-item">
                <span class="label">Peso:</span>
                <span class="value">{{ pet.weight }} kg</span>
              </div>
              <div class="detail-item">
                <span class="label">Dueño:</span>
                <span class="value">{{ getOwnerName(pet.ownerId) }}</span>
              </div>
            </div>
          </div>

          <div class="pet-actions">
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
              (click)="confirmDelete(pet)"
              title="Eliminar"
            >
              🗑️ Eliminar
            </button>
          </div>
        </div>
      </div>

      <!-- Estado Vacío -->
      <div class="empty-state" *ngIf="filteredPets.length === 0">
        <div class="empty-icon">🔍</div>
        <h3>No se encontraron mascotas</h3>
        <p *ngIf="searchTerm">
          No hay resultados para "{{ searchTerm }}"
        </p>
        <p *ngIf="!searchTerm && selectedSpecies !== 'all'">
          No hay mascotas de la especie seleccionada
        </p>
        <button class="btn-primary" routerLink="/pets/new">
          Registrar Primera Mascota
        </button>
      </div>

      <!-- Modal de Confirmación -->
      <div class="modal-overlay" *ngIf="showDeleteModal" (click)="cancelDelete()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>⚠️ Confirmar Eliminación</h3>
          </div>
          <div class="modal-body">
            <p>¿Estás seguro de que deseas eliminar a <strong>{{ petToDelete?.name }}</strong>?</p>
            <p class="warning-text">Esta acción no se puede deshacer.</p>
          </div>
          <div class="modal-actions">
            <button class="btn-cancel" (click)="cancelDelete()">
              Cancelar
            </button>
            <button class="btn-confirm" (click)="deletePet()">
              Sí, Eliminar
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .pet-list-container {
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
      background: linear-gradient(135deg, #4CAF50, #45a049);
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
      box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3);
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
      border-color: #4CAF50;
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
      border-color: #4CAF50;
      color: #4CAF50;
    }

    .filter-btn.active {
      background: #4CAF50;
      border-color: #4CAF50;
      color: white;
    }

    .filter-btn.dog.active {
      background: #FF9800;
      border-color: #FF9800;
    }

    .filter-btn.cat.active {
      background: #9C27B0;
      border-color: #9C27B0;
    }

    .filter-btn.bird.active {
      background: #2196F3;
      border-color: #2196F3;
    }

    .filter-btn.other.active {
      background: #607D8B;
      border-color: #607D8B;
    }

    .pets-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 24px;
    }

    .pet-card {
      background: white;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      overflow: hidden;
      transition: all 0.3s;
    }

    .pet-card:hover {
      transform: translateY(-8px);
      box-shadow: 0 8px 24px rgba(0,0,0,0.15);
    }

    .pet-header {
      position: relative;
      height: 200px;
      overflow: hidden;
      background: linear-gradient(135deg, #f5f5f5, #e0e0e0);
    }

    .pet-image {
      width: 100%;
      height: 100%;
    }

    .pet-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .pet-badge {
      position: absolute;
      top: 12px;
      right: 12px;
      background: white;
      border-radius: 50%;
      width: 48px;
      height: 48px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 8px rgba(0,0,0,0.2);
    }

    .species-icon {
      font-size: 28px;
    }

    .pet-body {
      padding: 20px;
    }

    .pet-body h3 {
      margin: 0 0 8px 0;
      font-size: 24px;
      color: #333;
    }

    .pet-breed {
      margin: 0 0 16px 0;
      color: #666;
      font-size: 16px;
    }

    .pet-details {
      display: grid;
      gap: 8px;
    }

    .detail-item {
      display: flex;
      justify-content: space-between;
      padding: 8px 0;
      border-bottom: 1px solid #f0f0f0;
    }

    .detail-item:last-child {
      border-bottom: none;
    }

    .detail-item .label {
      color: #999;
      font-size: 14px;
    }

    .detail-item .value {
      color: #333;
      font-weight: 600;
      font-size: 14px;
    }

    .pet-actions {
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
      background: #4CAF50;
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn-primary:hover {
      background: #45a049;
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

    .btn-confirm:hover {
      background: #d32f2f;
    }

    @media (max-width: 768px) {
      .header-content {
        flex-direction: column;
        align-items: stretch;
      }

      .pets-grid {
        grid-template-columns: 1fr;
      }

      .filter-buttons {
        flex-direction: column;
      }

      .filter-btn {
        width: 100%;
      }
    }
  `]
})
export class PetListComponent implements OnInit {
  pets: Pet[] = [];
  filteredPets: Pet[] = [];
  searchTerm: string = '';
  selectedSpecies: string = 'all';
  showDeleteModal: boolean = false;
  petToDelete: Pet | null = null;

  constructor(
    private petService: PetService,
    private ownerService: OwnerService
  ) {}

  ngOnInit(): void {
    this.loadPets();
  }

  private loadPets(): void {
    this.pets = this.petService.getAllPets();
    this.applyFilters();
  }

  applyFilters(): void {
    let filtered = [...this.pets];

    if (this.selectedSpecies !== 'all') {
      filtered = filtered.filter(pet => pet.species === this.selectedSpecies);
    }

    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(pet =>
        pet.name.toLowerCase().includes(term) ||
        pet.breed.toLowerCase().includes(term) ||
        pet.species.toLowerCase().includes(term)
      );
    }

    this.filteredPets = filtered;
  }

  filterBySpecies(species: string): void {
    this.selectedSpecies = species;
    this.applyFilters();
  }

  countBySpecies(species: string): number {
    return this.pets.filter(pet => pet.species === species).length;
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.applyFilters();
  }

  getOwnerName(ownerId: string): string {
    const owner = this.ownerService.getOwnerById(ownerId);
    return owner ? `${owner.firstName} ${owner.lastName}` : 'Desconocido';
  }

  getDefaultImage(species: string): string {
    const images: Record<string, string> = {
      'perro': 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400',
      'gato': 'https://images.unsplash.com/photo-1574158622682-e40e69881006?w=400',
      'ave': 'https://images.unsplash.com/photo-1552728089-57bdde30beb3?w=400',
      'otro': 'https://images.unsplash.com/photo-1425082661705-1834bfd09dca?w=400'
    };
    return images[species] || images['otro'];
  }

  onImageError(event: any, species: string): void {
    event.target.src = this.getDefaultImage(species);
  }

  confirmDelete(pet: Pet): void {
    this.petToDelete = pet;
    this.showDeleteModal = true;
  }

  cancelDelete(): void {
    this.petToDelete = null;
    this.showDeleteModal = false;
  }

  deletePet(): void {
    if (this.petToDelete) {
      const success = this.petService.deletePet(this.petToDelete.id);
      if (success) {
        this.loadPets();
        this.showDeleteModal = false;
        this.petToDelete = null;
        alert('Mascota eliminada correctamente');
      } else {
        alert('Error al eliminar la mascota');
      }
    }
  }
}