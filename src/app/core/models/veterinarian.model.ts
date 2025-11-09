export interface Veterinarian {
  id: string;
  firstName: string;
  lastName: string;
  specialty: string;
  license: string;
  email: string;
  phone: string;
  schedule: DaySchedule[];
}

export interface DaySchedule {
  day: number;
  startTime: string;
  endTime: string;
  available: boolean;
}

export class VeterinarianClass implements Veterinarian {
  id: string;
  firstName: string;
  lastName: string;
  specialty: string;
  license: string;
  email: string;
  phone: string;
  schedule: DaySchedule[];

  constructor(data: Partial<Veterinarian>) {
    this.id = data.id || this.generateId();
    this.firstName = data.firstName || '';
    this.lastName = data.lastName || '';
    this.specialty = data.specialty || '';
    this.license = data.license || '';
    this.email = data.email || '';
    this.phone = data.phone || '';
    this.schedule = data.schedule || this.getDefaultSchedule();
  }

  private generateId(): string {
    return `VET-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private getDefaultSchedule(): DaySchedule[] {
    return [
      { day: 1, startTime: '09:00', endTime: '18:00', available: true },
      { day: 2, startTime: '09:00', endTime: '18:00', available: true },
      { day: 3, startTime: '09:00', endTime: '18:00', available: true },
      { day: 4, startTime: '09:00', endTime: '18:00', available: true },
      { day: 5, startTime: '09:00', endTime: '18:00', available: true },
      { day: 6, startTime: '09:00', endTime: '13:00', available: true },
      { day: 0, startTime: '00:00', endTime: '00:00', available: false }
    ];
  }

  getFullName(): string {
    return `Dr. ${this.firstName} ${this.lastName}`;
  }

  isAvailable(day: number): boolean {
    const daySchedule = this.schedule.find(s => s.day === day);
    return daySchedule?.available || false;
  }
}