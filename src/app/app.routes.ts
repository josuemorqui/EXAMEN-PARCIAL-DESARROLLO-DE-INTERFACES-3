//src/app/app.routes.ts//
import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home.component';
import { LoginComponent } from './features/login/login.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { OwnerListComponent } from './features/owners/owner-list/owner-list.component';
import { OwnerFormComponent } from './features/owners/owner-form/owner-form.component';
import { AppointmentListComponent } from './features/appointments/appointment-list/appointment-list.component';
import { AppointmentFormComponent } from './features/appointments/appointment-form/appointment-form.component';
import { authGuard, roleGuard } from './core/guards/auth.guard';
import { ClientLayoutComponent } from './layouts/client-layout/client-layout.component';
import { VetLayoutComponent } from './layouts/vet-layout/vet-layout.component';

export const routes: Routes = [
  // 🔐 Login (público - SIN layout)
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  // 🏠 RUTAS PARA CLIENTES (Layout azul)
  {
    path: '',
    component: ClientLayoutComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['cliente'] },
    children: [
      { 
        path: '', 
        redirectTo: 'home', 
        pathMatch: 'full' 
      },
      { 
        path: 'home', 
        component: HomeComponent,
        title: 'Inicio - VetClinic'
      },
      { 
        path: 'my-pets', 
        loadChildren: () => import('./features/pets/pets.routes').then(m => m.PETS_ROUTES),
        title: 'Mis Mascotas - VetClinic'
      },
      { 
        path: 'my-appointments', 
        loadComponent: () => import('./features/appointments/appointment-form/appointment-form.component')
          .then(m => m.AppointmentFormComponent),
        title: 'Mis Citas - VetClinic'
      }
    ]
  },

  // 🩺 RUTAS PARA VETERINARIO (Layout verde)
  {
    path: 'admin',
    component: VetLayoutComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['veterinario'] },
    children: [
      { 
        path: '', 
        redirectTo: 'dashboard', 
        pathMatch: 'full' 
      },
      
      // Dashboard
      {
        path: 'dashboard',
        component: DashboardComponent,
        title: 'Panel de Control - VetClinic'
      },

      // Mascotas
      {
        path: 'pets',
        loadChildren: () => import('./features/pets/pets.routes').then(m => m.PETS_ROUTES)
      },

      // Citas
      {
        path: 'appointments',
        children: [
          { 
            path: '', 
            component: AppointmentListComponent, 
            title: 'Citas - VetClinic' 
          },
          { 
            path: 'new', 
            component: AppointmentFormComponent, 
            title: 'Nueva Cita - VetClinic' 
          },
          { 
            path: 'edit/:id', 
            component: AppointmentFormComponent, 
            title: 'Editar Cita - VetClinic' 
          }
        ]
      },

      // Dueños
      {
        path: 'owners',
        children: [
          { 
            path: '', 
            component: OwnerListComponent, 
            title: 'Dueños - VetClinic' 
          },
          { 
            path: 'new', 
            component: OwnerFormComponent, 
            title: 'Nuevo Dueño - VetClinic' 
          },
          { 
            path: 'edit/:id', 
            component: OwnerFormComponent, 
            title: 'Editar Dueño - VetClinic' 
          }
        ]
      }
    ]
  },
];