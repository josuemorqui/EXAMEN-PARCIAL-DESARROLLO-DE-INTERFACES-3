import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Veterinarian, VeterinarianClass } from '../models/veterinarian.model';

@Injectable({
  providedIn: 'root'
})
export class VeterinarianService {
  private veterinariansSubject = new BehaviorSubject<Veterinarian[]>(this.loadVeterinarians());
  public veterinarians$: Observable<Veterinarian[]> = this.veterinariansSubject.asObservable();

  constructor() {
    this.initializeSampleData();
  }

  private loadVeterinarians(): Veterinarian[] {
    const stored = localStorage.getItem('veterinarians');
    return stored ? JSON.parse(stored) : [];
  }

  private saveVeterinarians(veterinarians: Veterinarian[]): void {
    localStorage.setItem('veterinarians', JSON.stringify(veterinarians));
    this.veterinariansSubject.next(veterinarians);
  }

  private initializeSampleData(): void {
    if (this.loadVeterinarians().length === 0) {
      const sampleVets: Veterinarian[] = [
        new VeterinarianClass({
          id: 'VET-001',
          firstName: 'Carlos',
          lastName: 'Ramírez',
          specialty: 'Medicina General',
          license: 'CVP-12345',
          email: 'carlos.ramirez@vetclinic.com',
          phone: '987654321'
        }),
        new VeterinarianClass({
          id: 'VET-002',
          firstName: 'Ana',
          lastName: 'Torres',
          specialty: 'Cirugía',
          license: 'CVP-67890',
          email: 'ana.torres@vetclinic.com',
          phone: '987654322'
        }),
        new VeterinarianClass({
          id: 'VET-003',
          firstName: 'Luis',
          lastName: 'Mendoza',
          specialty: 'Dermatología',
          license: 'CVP-11223',
          email: 'luis.mendoza@vetclinic.com',
          phone: '987654323'
        })
      ];
      this.saveVeterinarians(sampleVets);
    }
  }

  getAllVeterinarians(): Veterinarian[] {
    return this.veterinariansSubject.value;
  }

  getVeterinarianById(id: string): Veterinarian | undefined {
    return this.veterinariansSubject.value.find(vet => vet.id === id);
  }

  getVeterinariansBySpecialty(specialty: string): Veterinarian[] {
    return this.veterinariansSubject.value.filter(
      vet => vet.specialty.toLowerCase() === specialty.toLowerCase()
    );
  }

  getAvailableVeterinarians(day: number): Veterinarian[] {
    return this.veterinariansSubject.value.filter(vet => {
      const daySchedule = vet.schedule.find(s => s.day === day);
      return daySchedule?.available || false;
    });
  }

  addVeterinarian(vetData: Partial<Veterinarian>): Veterinarian {
    const newVet = new VeterinarianClass(vetData);
    const vets = [...this.veterinariansSubject.value, newVet];
    this.saveVeterinarians(vets);
    return newVet;
  }

  updateVeterinarian(id: string, updates: Partial<Veterinarian>): Veterinarian | null {
    const vets = this.veterinariansSubject.value.map(vet =>
      vet.id === id ? { ...vet, ...updates } : vet
    );
    const updatedVet = vets.find(v => v.id === id);
    if (updatedVet) {
      this.saveVeterinarians(vets);
      return updatedVet;
    }
    return null;
  }

  deleteVeterinarian(id: string): boolean {
    const vets = this.veterinariansSubject.value.filter(vet => vet.id !== id);
    if (vets.length < this.veterinariansSubject.value.length) {
      this.saveVeterinarians(vets);
      return true;
    }
    return false;
  }

  searchVeterinarians(query: string): Veterinarian[] {
    const lowerQuery = query.toLowerCase();
    return this.veterinariansSubject.value.filter(vet =>
      vet.firstName.toLowerCase().includes(lowerQuery) ||
      vet.lastName.toLowerCase().includes(lowerQuery) ||
      vet.specialty.toLowerCase().includes(lowerQuery) ||
      vet.license.toLowerCase().includes(lowerQuery)
    );
  }

  isVeterinarianAvailable(id: string, day: number, time: string): boolean {
    const vet = this.getVeterinarianById(id);
    if (!vet) return false;

    const schedule = vet.schedule.find(s => s.day === day);
    if (!schedule || !schedule.available) return false;

    const [hours, minutes] = time.split(':').map(Number);
    const timeInMinutes = hours * 60 + minutes;

    const [startHours, startMinutes] = schedule.startTime.split(':').map(Number);
    const startInMinutes = startHours * 60 + startMinutes;

    const [endHours, endMinutes] = schedule.endTime.split(':').map(Number);
    const endInMinutes = endHours * 60 + endMinutes;

    return timeInMinutes >= startInMinutes && timeInMinutes < endInMinutes;
  }
}