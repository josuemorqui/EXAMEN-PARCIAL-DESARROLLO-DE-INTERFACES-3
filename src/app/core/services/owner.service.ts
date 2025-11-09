import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Owner, OwnerClass } from '../models/owner.model';

@Injectable({
  providedIn: 'root'
})
export class OwnerService {
  private ownersSubject = new BehaviorSubject<Owner[]>(this.loadOwners());
  public owners$: Observable<Owner[]> = this.ownersSubject.asObservable();

  constructor() {
    this.initializeSampleData();
  }

  private loadOwners(): Owner[] {
    const stored = localStorage.getItem('owners');
    return stored ? JSON.parse(stored) : [];
  }

  private saveOwners(owners: Owner[]): void {
    localStorage.setItem('owners', JSON.stringify(owners));
    this.ownersSubject.next(owners);
  }

  private initializeSampleData(): void {
    if (this.loadOwners().length === 0) {
      const sampleOwners: Owner[] = [
        new OwnerClass({
          id: 'OWN-1',
          firstName: 'Juan',
          lastName: 'Pérez',
          email: 'juan.perez@email.com',
          phone: '999888777',
          address: 'Av. Principal 123',
          dni: '12345678',
          pets: []
        }),
        new OwnerClass({
          id: 'OWN-2',
          firstName: 'María',
          lastName: 'García',
          email: 'maria.garcia@email.com',
          phone: '988777666',
          address: 'Calle Secundaria 456',
          dni: '87654321',
          pets: []
        })
      ];
      this.saveOwners(sampleOwners);
    }
  }

  getAllOwners(): Owner[] {
    return this.ownersSubject.value;
  }

  getOwnerById(id: string): Owner | undefined {
    return this.ownersSubject.value.find(owner => owner.id === id);
  }

  addOwner(ownerData: Partial<Owner>): Owner {
    const newOwner = new OwnerClass(ownerData);
    const owners = [...this.ownersSubject.value, newOwner];
    this.saveOwners(owners);
    return newOwner;
  }

  updateOwner(id: string, updates: Partial<Owner>): Owner | null {
    const owners = this.ownersSubject.value.map(owner =>
      owner.id === id ? { ...owner, ...updates } : owner
    );
    const updatedOwner = owners.find(o => o.id === id);
    if (updatedOwner) {
      this.saveOwners(owners);
      return updatedOwner;
    }
    return null;
  }

  deleteOwner(id: string): boolean {
    const owners = this.ownersSubject.value.filter(owner => owner.id !== id);
    if (owners.length < this.ownersSubject.value.length) {
      this.saveOwners(owners);
      return true;
    }
    return false;
  }

  searchOwners(query: string): Owner[] {
    const lowerQuery = query.toLowerCase();
    return this.ownersSubject.value.filter(owner =>
      owner.firstName.toLowerCase().includes(lowerQuery) ||
      owner.lastName.toLowerCase().includes(lowerQuery) ||
      owner.email.toLowerCase().includes(lowerQuery) ||
      owner.dni.includes(query)
    );
  }
}