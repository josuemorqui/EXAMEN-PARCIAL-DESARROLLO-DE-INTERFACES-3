import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, RouterOutlet, Router } from '@angular/router';

@Component({
  selector: 'app-client-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, RouterOutlet],
  template: `
    <div class="app-container">
      <!-- Navbar Cliente -->
      <nav class="navbar">
        <div class="navbar-content">
          <div class="navbar-brand">
            <span class="logo">🏥</span>
            <span class="brand-text">VetClinic</span>
          </div>

          <button class="mobile-menu-btn" (click)="toggleMenu()">
            {{ menuOpen ? '✕' : '☰' }}
          </button>

          <ul class="nav-links" [class.open]="menuOpen">
            <li>
              <a routerLink="/home" routerLinkActive="active" [routerLinkActiveOptions]="{exact: false}" (click)="closeMenu()">
                <span class="nav-icon">🏠</span>
                <span>Inicio</span>
              </a>
            </li>
            <li>
              <a routerLink="/my-pets" routerLinkActive="active" [routerLinkActiveOptions]="{exact: false}" (click)="closeMenu()">
                <span class="nav-icon">🐾</span>
                <span>Mis Mascotas</span>
              </a>
            </li>
            <li>
              <a routerLink="/my-appointments" routerLinkActive="active" [routerLinkActiveOptions]="{exact: false}" (click)="closeMenu()">
                <span class="nav-icon">📅</span>
                <span>Mis Citas</span>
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

      <!-- Footer Cliente -->
      <footer class="footer">
        <div class="footer-content">
          <p>&copy; 2024 VetClinic. Tu clínica veterinaria de confianza.</p>
          <p class="footer-info">Cuidamos a tus mascotas como si fueran nuestras</p>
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
      background: linear-gradient(135deg, #2196F3, #1976D2);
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
        background: linear-gradient(135deg, #2196F3, #1976D2);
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

      .nav-links {
        top: 60px;
        height: calc(100vh - 60px);
      }
    }
  `]
})
export class ClientLayoutComponent {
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