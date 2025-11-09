import { Pipe, PipeTransform } from '@angular/core';
import { AppointmentStatus } from '../../core/models/appointment.model';

@Pipe({
  name: 'appointmentStatusColor',
  standalone: true
})
export class AppointmentStatusColorPipe implements PipeTransform {
  private colorMap: Record<AppointmentStatus, string> = {
    'pendiente': 'warning',
    'confirmada': 'info',
    'completada': 'success',
    'cancelada': 'danger'
  };

  transform(status: AppointmentStatus): string {
    return this.colorMap[status] || 'secondary';
  }
}