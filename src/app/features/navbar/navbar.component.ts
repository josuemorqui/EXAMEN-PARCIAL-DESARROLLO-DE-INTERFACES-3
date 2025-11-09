import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService, User } from '../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <nav class="navbar">
      <div class="navbar-container">
        <!-- Logo -->
        <div class="navbar-brand">
          <span class="logo">🐾 VetCare</span>
        </div>

        <!-- Links de navegación (solo para veterinario) -->
        <div class="navbar-links" *ngIf="currentUser?.role === 'veterinario'">
          <a routerLink="/dashboard" class="nav-link">Dashboard</a>
          <a routerLink="/citas" class="nav-link">Citas</a>
          <a routerLink="/mascotas" class="nav-link">Mascotas</a>
          <a routerLink="/duenos" class="nav-link">Dueños</a>
        </div>

        <!-- User info y logout -->
        <div class="navbar-user" *ngIf="currentUser">
          <div class="user-info">
            <span class="user-icon">👤</span>
            <div class="user-details">
              <span class="user-name">{{ currentUser.name }}</span>
              <span class="user-role">{{ getRoleLabel(currentUser.role) }}</span>
            </div>
          </div>
          <button class="btn-logout" (click)="logout()">
            Cerrar Sesión
          </button>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      background: white;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      padding: 1rem 2rem;
    }

    .navbar-container {
      max-width: 1280px;
      margin: 0 auto;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 2rem;
    }

    .navbar-brand .logo {
      font-size: 1.5rem;
      font-weight: bold;
      color: #2563eb;
    }

    .navbar-links {
      display: flex;
      gap: 1.5rem;
      flex: 1;
    }

    .nav-link {
      color: #374151;
      text-decoration: none;
      font-weight: 500;
      transition: color 0.3s;
      
      &:hover {
        color: #2563eb;
      }
    }

    .navbar-user {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .user-icon {
      font-size: 2rem;
    }

    .user-details {
      display: flex;
      flex-direction: column;
    }

    .user-name {
      font-weight: 600;
      color: #111827;
      font-size: 0.875rem;
    }

    .user-role {
      font-size: 0.75rem;
      color: #6b7280;
    }

    .btn-logout {
      background: linear-gradient(135deg, #ef4444, #dc2626);
      color: white;
      border: none;
      padding: 0.5rem 1rem;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
      
      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(239, 68, 68, 0.4);
      }
    }
  `]
})
export class NavbarComponent implements OnInit {
  currentUser: User | null = null;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.currentUser.subscribe(user => {
      this.currentUser = user;
    });
  }

  logout(): void {
    if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
      this.authService.logout();
    }
  }

  getRoleLabel(role: string): string {
    return role === 'veterinario' ? 'Veterinario' : 'Cliente';
  }
}