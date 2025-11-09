import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { MedicalRecord, MedicalRecordClass } from '../models/medical-record.model';

@Injectable({
  providedIn: 'root'
})
export class MedicalRecordService {
  private recordsSubject = new BehaviorSubject<MedicalRecord[]>(this.loadRecords());
  public records$: Observable<MedicalRecord[]> = this.recordsSubject.asObservable();

  constructor() {}

  private loadRecords(): MedicalRecord[] {
    const stored = localStorage.getItem('medicalRecords');
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.map((record: any) => ({
        ...record,
        date: new Date(record.date),
        nextVisit: record.nextVisit ? new Date(record.nextVisit) : undefined
      }));
    }
    return [];
  }

  private saveRecords(records: MedicalRecord[]): void {
    localStorage.setItem('medicalRecords', JSON.stringify(records));
    this.recordsSubject.next(records);
  }

  getAllRecords(): MedicalRecord[] {
    return this.recordsSubject.value;
  }

  getRecordById(id: string): MedicalRecord | undefined {
    return this.recordsSubject.value.find(record => record.id === id);
  }

  getRecordsByPet(petId: string): MedicalRecord[] {
    return this.recordsSubject.value
      .filter(record => record.petId === petId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  getRecordsByAppointment(appointmentId: string): MedicalRecord[] {
    return this.recordsSubject.value.filter(
      record => record.appointmentId === appointmentId
    );
  }

  getRecordsByVeterinarian(veterinarianId: string): MedicalRecord[] {
    return this.recordsSubject.value.filter(
      record => record.veterinarianId === veterinarianId
    );
  }

  addRecord(recordData: Partial<MedicalRecord>): MedicalRecord {
    const newRecord = new MedicalRecordClass(recordData);
    const records = [...this.recordsSubject.value, newRecord];
    this.saveRecords(records);
    return newRecord;
  }

  updateRecord(id: string, updates: Partial<MedicalRecord>): MedicalRecord | null {
    const records = this.recordsSubject.value.map(record =>
      record.id === id ? { ...record, ...updates } : record
    );
    const updatedRecord = records.find(r => r.id === id);
    if (updatedRecord) {
      this.saveRecords(records);
      return updatedRecord;
    }
    return null;
  }

  deleteRecord(id: string): boolean {
    const records = this.recordsSubject.value.filter(record => record.id !== id);
    if (records.length < this.recordsSubject.value.length) {
      this.saveRecords(records);
      return true;
    }
    return false;
  }

  searchRecords(query: string): MedicalRecord[] {
    const lowerQuery = query.toLowerCase();
    return this.recordsSubject.value.filter(record =>
      record.diagnosis.toLowerCase().includes(lowerQuery) ||
      record.treatment.toLowerCase().includes(lowerQuery) ||
      record.observations.toLowerCase().includes(lowerQuery) ||
      record.medications.some(med => med.toLowerCase().includes(lowerQuery))
    );
  }

  getRecentRecords(limit: number = 10): MedicalRecord[] {
    return this.recordsSubject.value
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, limit);
  }

  getRecordsByDateRange(startDate: Date, endDate: Date): MedicalRecord[] {
    return this.recordsSubject.value.filter(record => {
      const recordDate = new Date(record.date);
      return recordDate >= startDate && recordDate <= endDate;
    });
  }
}