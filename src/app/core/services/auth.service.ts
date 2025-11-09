//src/app/core/service/auth.service.ts//
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable } from 'rxjs';

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'veterinario' | 'cliente';
}

export interface LoginResponse {
  success: boolean;
  role?: 'veterinario' | 'cliente';
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject: BehaviorSubject<User | null>;
  public currentUser: Observable<User | null>;

  // Usuarios de prueba
  private mockUsers = [
    {
      id: '1',
      email: 'vet@vetcare.com',
      password: 'vet123',
      name: 'Dr. Juan Pérez',
      role: 'veterinario' as const
    },
    {
      id: '2',
      email: 'cliente@vetcare.com',
      password: 'cliente123',
      name: 'María García',
      role: 'cliente' as const
    }
  ];

  constructor(private router: Router) {
    // Cargar usuario desde localStorage
    const storedUser = this.loadUserFromStorage();
    console.log('🔄 AuthService inicializado - Usuario en localStorage:', storedUser);
    
    this.currentUserSubject = new BehaviorSubject<User | null>(storedUser);
    this.currentUser = this.currentUserSubject.asObservable();
  }

  private loadUserFromStorage(): User | null {
    try {
      const storedUser = localStorage.getItem('currentUser');
      if (storedUser) {
        const user = JSON.parse(storedUser);
        console.log('✅ Usuario cargado desde localStorage:', user);
        return user;
      }
    } catch (error) {
      console.error('❌ Error al cargar usuario desde localStorage:', error);
      localStorage.removeItem('currentUser');
    }
    return null;
  }

  public get currentUserValue(): User | null {
    return this.currentUserSubject.value;
  }

  login(email: string, password: string): LoginResponse {
    console.log('🔐 Intentando login con:', email);
    
    const user = this.mockUsers.find(
      u => u.email === email && u.password === password
    );

    if (user) {
      // Crear objeto de usuario sin la contraseña
      const userWithoutPassword: User = {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      };

      // Guardar en localStorage
      try {
        localStorage.setItem('currentUser', JSON.stringify(userWithoutPassword));
        console.log('✅ Usuario guardado en localStorage:', userWithoutPassword);
      } catch (error) {
        console.error('❌ Error al guardar en localStorage:', error);
      }

      this.currentUserSubject.next(userWithoutPassword);
      console.log('✅ Login exitoso - Rol:', user.role);

      return {
        success: true,
        role: user.role
      };
    }

    console.log('❌ Login fallido - Credenciales incorrectas');
    return {
      success: false,
      message: 'Credenciales incorrectas'
    };
  }

  logout(): void {
    console.log('👋 Cerrando sesión...');
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  isAuthenticated(): boolean {
    const authenticated = this.currentUserValue !== null;
    console.log('🔍 isAuthenticated:', authenticated, '- Usuario:', this.currentUserValue);
    return authenticated;
  }

  hasRole(role: 'veterinario' | 'cliente'): boolean {
    const user = this.currentUserValue;
    const hasRole = user !== null && user.role === role;
    console.log(`🎭 hasRole(${role}):`, hasRole, '- Usuario actual:', user?.role);
    return hasRole;
  }

  isVeterinario(): boolean {
    return this.hasRole('veterinario');
  }

  isCliente(): boolean {
    return this.hasRole('cliente');
  }
}