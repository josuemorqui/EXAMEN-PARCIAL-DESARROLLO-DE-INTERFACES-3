import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent {
onLogin() {
throw new Error('Method not implemented.');
}
isVisible: any;
onVerAdopciones() {
throw new Error('Method not implemented.');
}
onAgendarCita() {
throw new Error('Method not implemented.');
}
  features = [
    {
      icon: '📅',
      title: 'Gestión de Citas',
      description: 'Programa y administra citas de manera eficiente',
      link: '/appointments'
    },
    {
      icon: '🐾',
      title: 'Registro de Mascotas',
      description: 'Mantén actualizada la información de tus pacientes',
      link: '/pets'
    },
    {
      icon: '👨‍⚕️',
      title: 'Historial Médico',
      description: 'Accede al historial completo de cada mascota',
      link: '/dashboard'
    },
    {
      icon: '👥',
      title: 'Gestión de Dueños',
      description: 'Administra la información de los propietarios',
      link: '/owners'
    }
  ];

  stats = [
    { value: '500+', label: 'Mascotas Registradas' },
    { value: '350+', label: 'Clientes Activos' },
    { value: '1000+', label: 'Citas Realizadas' },
    { value: '98%', label: 'Satisfacción' }
  ];
activeService: any;
setActiveService: any;
services: any;
}
