import { Routes } from '@angular/router';

export const PETS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pet-list/pet-list.component')
      .then(m => m.PetListComponent),
    title: 'Mascotas - Veterinaria'
  },
  {
    path: 'new',
    loadComponent: () => import('./pet-form/pet-form.component')
      .then(m => m.PetFormComponent),
    title: 'Nueva Mascota - Veterinaria'
  }
];