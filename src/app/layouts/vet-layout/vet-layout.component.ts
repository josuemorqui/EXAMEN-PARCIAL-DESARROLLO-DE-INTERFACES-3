import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, RouterOutlet, Router } from '@angular/router';

@Component({
  selector: 'app-vet-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, RouterOutlet],
  template: `
    <div class="app-container">
      <!-- Navbar Veterinario -->
      <nav class="navbar">
        <div class="navbar-content">
          <div class="navbar-brand">
            <span class="logo">🏥</span>
            <span class="brand-text">VetClinic</span>
            <span class="role-badge">Admin</span>
          </div>

          <button class="mobile-menu-btn" (click)="toggleMenu()">
            {{ menuOpen ? '✕' : '☰' }}
          </button>

          <ul class="nav-links" [class.open]="menuOpen">
            <li>
              <a routerLink="/admin/dashboard" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}" (click)="closeMenu()">
                <span class="nav-icon">📊</span>
                <span>Dashboard</span>
              </a>
            </li>
            <li>
              <a routerLink="/admin/pets" routerLinkActive="active" [routerLinkActiveOptions]="{exact: false}" (click)="closeMenu()">
                <span class="nav-icon">🐾</span>
                <span>Mascotas</span>
              </a>
            </li>
            <li>
              <a routerLink="/admin/appointments" routerLinkActive="active" [routerLinkActiveOptions]="{exact: false}" (click)="closeMenu()">
                <span class="nav-icon">📅</span>
                <span>Citas</span>
              </a>
            </li>
            <li>
              <a routerLink="/admin/owners" routerLinkActive="active" [routerLinkActiveOptions]="{exact: false}" (click)="closeMenu()">
                <span class="nav-icon">👥</span>
                <span>Dueños</span>
              </a>
            </li>
            <li>
              <button class="logout-btn" (click)="logout()">
                <span class="nav-icon">🚪</span>
                <span>Cerrar Sesión</span>
              </button>
            </li>
          </ul>
        </div>
      </nav>

      <!-- Main Content -->
      <main class="main-content">
        <router-outlet></router-outlet>
      </main>

      <!-- Footer Veterinario -->
      <footer class="footer">
        <div class="footer-content">
          <p>&copy; 2024 VetClinic. Sistema de Gestión Veterinaria.</p>
          <p class="footer-info">Panel de Administración - Desarrollado con Angular y TypeScript</p>
        </div>
      </footer>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      min-height: 100vh;
    }

    .app-container {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      background: #f5f7fa;
    }

    .navbar {
      background: linear-gradient(135deg, #4CAF50, #45a049);
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      position: sticky;
      top: 0;
      z-index: 100;
    }

    .navbar-content {
      max-width: 1400px;
      margin: 0 auto;
      padding: 0 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      height: 70px;
    }

    .navbar-brand {
      display: flex;
      align-items: center;
      gap: 12px;
      cursor: pointer;
      user-select: none;
    }

    .logo {
      font-size: 32px;
    }

    .brand-text {
      font-size: 24px;
      font-weight: 700;
      color: white;
      letter-spacing: -0.5px;
    }

    .role-badge {
      background: rgba(255, 255, 255, 0.25);
      color: white;
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .mobile-menu-btn {
      display: none;
      background: none;
      border: none;
      color: white;
      font-size: 28px;
      cursor: pointer;
      padding: 8px;
    }

    .nav-links {
      display: flex;
      list-style: none;
      margin: 0;
      padding: 0;
      gap: 8px;
      align-items: center;
    }

    .nav-links li {
      margin: 0;
    }

    .nav-links a,
    .logout-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 20px;
      color: white;
      text-decoration: none;
      border-radius: 8px;
      font-weight: 600;
      transition: all 0.2s;
      white-space: nowrap;
      border: none;
      background: none;
      cursor: pointer;
      font-size: 16px;
      font-family: inherit;
    }

    .nav-links a:hover,
    .logout-btn:hover {
      background: rgba(255, 255, 255, 0.15);
    }

    .nav-links a.active {
      background: rgba(255, 255, 255, 0.25);
    }

    .nav-icon {
      font-size: 20px;
    }

    .main-content {
      flex: 1;
      padding: 20px 0;
    }

    .footer {
      background: white;
      border-top: 1px solid #e0e0e0;
      margin-top: auto;
    }

    .footer-content {
      max-width: 1400px;
      margin: 0 auto;
      padding: 24px 20px;
      text-align: center;
      color: #666;
    }

    .footer-content p {
      margin: 4px 0;
      font-size: 14px;
    }

    .footer-info {
      color: #999;
      font-size: 12px;
    }

    @media (max-width: 768px) {
      .mobile-menu-btn {
        display: block;
      }

      .nav-links {
        position: fixed;
        top: 70px;
        left: -100%;
        width: 80%;
        max-width: 300px;
        height: calc(100vh - 70px);
        background: linear-gradient(135deg, #4CAF50, #45a049);
        flex-direction: column;
        padding: 20px;
        gap: 4px;
        transition: left 0.3s ease;
        box-shadow: 2px 0 8px rgba(0,0,0,0.1);
      }

      .nav-links.open {
        left: 0;
      }

      .nav-links li {
        width: 100%;
      }

      .nav-links a,
      .logout-btn {
        width: 100%;
        padding: 14px 16px;
      }

      .brand-text {
        font-size: 20px;
      }

      .logo {
        font-size: 28px;
      }

      .role-badge {
        font-size: 10px;
        padding: 3px 8px;
      }

      .main-content {
        padding: 16px 0;
      }
    }

    @media (max-width: 480px) {
      .navbar-content {
        height: 60px;
      }

      .brand-text {
        display: none;
      }

      .role-badge {
        font-size: 9px;
        padding: 2px 6px;
      }

      .nav-links {
        top: 60px;
        height: calc(100vh - 60px);
      }
    }
  `]
})
export class VetLayoutComponent {
  menuOpen = false;

  constructor(private router: Router) {}

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  closeMenu(): void {
    this.menuOpen = false;
  }

  logout(): void {
    // Aquí tu lógica de logout
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }
}