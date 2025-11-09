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

export class MedicalRecordClass implements MedicalRecord {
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

  constructor(data: Partial<MedicalRecord>) {
    this.id = data.id || this.generateId();
    this.petId = data.petId || '';
    this.appointmentId = data.appointmentId || '';
    this.date = data.date || new Date();
    this.diagnosis = data.diagnosis || '';
    this.treatment = data.treatment || '';
    this.medications = data.medications || [];
    this.observations = data.observations || '';
    this.veterinarianId = data.veterinarianId || '';
    this.nextVisit = data.nextVisit;
  }

  private generateId(): string {
    return `MED-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}