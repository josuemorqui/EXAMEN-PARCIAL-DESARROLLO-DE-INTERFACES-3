export type AppointmentStatus = 'pendiente' | 'confirmada' | 'completada' | 'cancelada';

export interface Appointment {
  id: string;
  petId: string;
  ownerId: string;
  veterinarianId: string;
  date: Date;
  time: string;
  reason: string;
  status: AppointmentStatus;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export class AppointmentClass implements Appointment {
  id: string;
  petId: string;
  ownerId: string;
  veterinarianId: string;
  date: Date;
  time: string;
  reason: string;
  status: AppointmentStatus;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;

  constructor(data: Partial<Appointment>) {
    this.id = data.id || this.generateId();
    this.petId = data.petId || '';
    this.ownerId = data.ownerId || '';
    this.veterinarianId = data.veterinarianId || '';
    this.date = data.date || new Date();
    this.time = data.time || '09:00';
    this.reason = data.reason || '';
    this.status = data.status || 'pendiente';
    this.notes = data.notes;
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  private generateId(): string {
    return `APP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  confirm(): void {
    this.status = 'confirmada';
    this.updatedAt = new Date();
  }

  complete(): void {
    this.status = 'completada';
    this.updatedAt = new Date();
  }

  cancel(): void {
    this.status = 'cancelada';
    this.updatedAt = new Date();
  }

  isUpcoming(): boolean {
    const appointmentDateTime = new Date(this.date);
    const [hours, minutes] = this.time.split(':').map(Number);
    appointmentDateTime.setHours(hours, minutes);
    return appointmentDateTime > new Date() && this.status !== 'cancelada';
  }
}