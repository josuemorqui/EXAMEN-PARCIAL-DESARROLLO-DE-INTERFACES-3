import { Injectable, PLATFORM_ID, Inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject, Observable } from 'rxjs';
import { Appointment, AppointmentClass, AppointmentStatus } from '../models/appointment.model';

@Injectable({
  providedIn: 'root'
})
export class AppointmentService {
  private appointmentsSubject = new BehaviorSubject<Appointment[]>(this.loadAppointments());
  public appointments$: Observable<Appointment[]> = this.appointmentsSubject.asObservable();

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {}

  private loadAppointments(): Appointment[] {
    if (isPlatformBrowser(this.platformId)) {
      const stored = localStorage.getItem('appointments');
      if (stored) {
        const parsed = JSON.parse(stored);
        return parsed.map((apt: any) => ({
          ...apt,
          date: new Date(apt.date),
          createdAt: new Date(apt.createdAt),
          updatedAt: new Date(apt.updatedAt)
        }));
      }
    }
    return [];
  }

  private saveAppointments(appointments: Appointment[]): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('appointments', JSON.stringify(appointments));
    }
    this.appointmentsSubject.next(appointments);
  }

  getAllAppointments(): Appointment[] {
    return this.appointmentsSubject.value;
  }

  getAppointmentById(id: string): Appointment | undefined {
    return this.appointmentsSubject.value.find(apt => apt.id === id);
  }

  getAppointmentsByPet(petId: string): Appointment[] {
    return this.appointmentsSubject.value.filter(apt => apt.petId === petId);
  }

  getAppointmentsByOwner(ownerId: string): Appointment[] {
    return this.appointmentsSubject.value.filter(apt => apt.ownerId === ownerId);
  }

  getAppointmentsByDate(date: Date): Appointment[] {
    return this.appointmentsSubject.value.filter(apt => 
      apt.date.toDateString() === date.toDateString()
    );
  }

  getUpcomingAppointments(): Appointment[] {
    const now = new Date();
    return this.appointmentsSubject.value
      .filter(apt => {
        const aptDate = new Date(apt.date);
        const [hours, minutes] = apt.time.split(':').map(Number);
        aptDate.setHours(hours, minutes);
        return aptDate > now && apt.status !== 'cancelada';
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }

  addAppointment(appointmentData: Partial<Appointment>): Appointment {
    const newAppointment = new AppointmentClass(appointmentData);
    const appointments = [...this.appointmentsSubject.value, newAppointment];
    this.saveAppointments(appointments);
    return newAppointment;
  }

  updateAppointment(id: string, updates: Partial<Appointment>): Appointment | null {
    const appointments = this.appointmentsSubject.value.map(apt =>
      apt.id === id ? { ...apt, ...updates, updatedAt: new Date() } : apt
    );
    const updatedAppointment = appointments.find(a => a.id === id);
    if (updatedAppointment) {
      this.saveAppointments(appointments);
      return updatedAppointment;
    }
    return null;
  }

  updateAppointmentStatus(id: string, status: AppointmentStatus): Appointment | null {
    return this.updateAppointment(id, { status });
  }

  deleteAppointment(id: string): boolean {
    const appointments = this.appointmentsSubject.value.filter(apt => apt.id !== id);
    if (appointments.length < this.appointmentsSubject.value.length) {
      this.saveAppointments(appointments);
      return true;
    }
    return false;
  }

  isTimeSlotAvailable(veterinarianId: string, date: Date, time: string): boolean {
    return !this.appointmentsSubject.value.some(apt =>
      apt.veterinarianId === veterinarianId &&
      apt.date.toDateString() === date.toDateString() &&
      apt.time === time &&
      apt.status !== 'cancelada'
    );
  }

  getAvailableTimeSlots(veterinarianId: string, date: Date): string[] {
    const allSlots = this.generateTimeSlots();
    return allSlots.filter(slot => 
      this.isTimeSlotAvailable(veterinarianId, date, slot)
    );
  }

  private generateTimeSlots(): string[] {
    const slots: string[] = [];
    for (let hour = 9; hour < 18; hour++) {
      slots.push(`${hour.toString().padStart(2, '0')}:00`);
      slots.push(`${hour.toString().padStart(2, '0')}:30`);
    }
    return slots;
  }
}