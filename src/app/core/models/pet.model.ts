export interface Pet {
  id: string;
  name: string;
  species: 'perro' | 'gato' | 'ave' | 'otro';
  breed: string;
  birthDate: Date;
  weight: number;
  ownerId: string;
  imageUrl?: string;
  medicalHistory: MedicalRecord[];
  createdAt: Date;
  updatedAt: Date;
}

export interface MedicalRecord {
  id: string;
  petId: string;
  appointmentId: string;
  date: Date;
  diagnosis: string;
  treatment: string;
  medications: string[];
  observations: string;
  veterinarianId: string;
  nextVisit?: Date;
}

export class PetClass implements Pet {
  id: string;
  name: string;
  species: 'perro' | 'gato' | 'ave' | 'otro';
  breed: string;
  birthDate: Date;
  weight: number;
  ownerId: string;
  imageUrl?: string;
  medicalHistory: MedicalRecord[];
  createdAt: Date;
  updatedAt: Date;

  constructor(data: Partial<Pet>) {
    this.id = data.id || this.generateId();
    this.name = data.name || '';
    this.species = data.species || 'perro';
    this.breed = data.breed || '';
    this.birthDate = data.birthDate || new Date();
    this.weight = data.weight || 0;
    this.ownerId = data.ownerId || '';
    this.imageUrl = data.imageUrl;
    this.medicalHistory = data.medicalHistory || [];
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  private generateId(): string {
    return `PET-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  getAge(): number {
    const today = new Date();
    const birth = new Date(this.birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  }

  updateWeight(newWeight: number): void {
    this.weight = newWeight;
    this.updatedAt = new Date();
  }
}