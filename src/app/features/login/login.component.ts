//src/app/features/login/login.component.ts//
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  email: string = '';
  password: string = '';
  showPassword: boolean = false;
  errorMessage: string = '';
  isLoading: boolean = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit(): void {
    this.errorMessage = '';
    
    if (!this.email || !this.password) {
      this.errorMessage = 'Por favor completa todos los campos';
      return;
    }

    this.isLoading = true;

    // Simulación de login
    setTimeout(() => {
      const result = this.authService.login(this.email, this.password);
      
      if (result.success) {
        // Redirigir según el rol con las nuevas rutas
        if (result.role === 'veterinario') {
          this.router.navigate(['/admin/dashboard']);
        } else if (result.role === 'cliente') {
          this.router.navigate(['/home']);
        } else {
          // Rol desconocido
          this.errorMessage = 'Rol de usuario no reconocido';
          this.isLoading = false;
        }
      } else {
        this.errorMessage = result.message || 'Credenciales incorrectas';
        this.isLoading = false;
      }
    }, 1000);
  }

  goToHome(): void {
    this.router.navigate(['/home']);
  }
}
