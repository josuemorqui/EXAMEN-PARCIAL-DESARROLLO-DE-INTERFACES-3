import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service'; // ⚠️ Verifica que esta ruta sea correcta

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  console.log('🛡 authGuard - Checking authentication for:', state.url);
  console.log('🛡 authGuard - Current user:', authService.currentUserValue);
  
  if (authService.isAuthenticated()) {
    console.log('✅ authGuard - Usuario autenticado');
    return true;
  }
  
  console.log('❌ authGuard - Usuario NO autenticado, redirigiendo a login');
  router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
  return false;
};

export const roleGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  console.log('🛡 roleGuard - Checking role for:', state.url);

  // Primero verificar autenticación
  if (!authService.isAuthenticated()) {
    console.log('❌ roleGuard - Usuario NO autenticado');
    router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
    return false;
  }

  const allowedRoles = route.data['roles'] as Array<'veterinario' | 'cliente'>;
  const currentUser = authService.currentUserValue;

  console.log('👤 Usuario actual:', currentUser);
  console.log('🎭 Roles permitidos:', allowedRoles);
  console.log('🔍 Rol del usuario:', currentUser?.role);

  if (currentUser && allowedRoles && allowedRoles.includes(currentUser.role)) {
    console.log('✅ roleGuard - Acceso permitido');
    return true;
  }

  console.log('❌ roleGuard - Rol no autorizado');
  
  // Redirigir según el rol del usuario - RUTAS CORREGIDAS
  if (authService.isVeterinario()) {
    console.log('🩺 Redirigiendo a /admin/dashboard');
    router.navigate(['/admin/dashboard']);
  } else {
    console.log('🏠 Redirigiendo a /home');
    router.navigate(['/home']);
  }

  return false;
};