import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Pet, PetClass } from '../models/pet.model';

@Injectable({
  providedIn: 'root'
})
export class PetService {
  private petsSubject = new BehaviorSubject<Pet[]>(this.loadPets());
  public pets$: Observable<Pet[]> = this.petsSubject.asObservable();

  constructor() {
    this.initializeSampleData();
  }

  private loadPets(): Pet[] {
    const stored = localStorage.getItem('pets');
    return stored ? JSON.parse(stored) : [];
  }

  private savePets(pets: Pet[]): void {
    localStorage.setItem('pets', JSON.stringify(pets));
    this.petsSubject.next(pets);
  }

  private initializeSampleData(): void {
    if (this.loadPets().length === 0) {
      const samplePets: Pet[] = [
        new PetClass({
          name: 'Max',
          species: 'perro',
          breed: 'Labrador',
          birthDate: new Date('2020-05-15'),
          weight: 25.5,
          ownerId: 'OWN-1',
          medicalHistory: []
        }),
        new PetClass({
          name: 'Luna',
          species: 'gato',
          breed: 'Siamés',
          birthDate: new Date('2021-03-20'),
          weight: 4.2,
          ownerId: 'OWN-2',
          medicalHistory: []
        })
      ];
      this.savePets(samplePets);
    }
  }

  getAllPets(): Pet[] {
    return this.petsSubject.value;
  }

  getPetById(id: string): Pet | undefined {
    return this.petsSubject.value.find(pet => pet.id === id);
  }

  getPetsByOwner(ownerId: string): Pet[] {
    return this.petsSubject.value.filter(pet => pet.ownerId === ownerId);
  }

  addPet(petData: Partial<Pet>): Pet {
    const newPet = new PetClass(petData);
    const pets = [...this.petsSubject.value, newPet];
    this.savePets(pets);
    return newPet;
  }

  updatePet(id: string, updates: Partial<Pet>): Pet | null {
    const pets = this.petsSubject.value.map(pet => 
      pet.id === id ? { ...pet, ...updates, updatedAt: new Date() } : pet
    );
    const updatedPet = pets.find(p => p.id === id);
    if (updatedPet) {
      this.savePets(pets);
      return updatedPet;
    }
    return null;
  }

  deletePet(id: string): boolean {
    const pets = this.petsSubject.value.filter(pet => pet.id !== id);
    if (pets.length < this.petsSubject.value.length) {
      this.savePets(pets);
      return true;
    }
    return false;
  }

  searchPets(query: string): Pet[] {
    const lowerQuery = query.toLowerCase();
    return this.petsSubject.value.filter(pet =>
      pet.name.toLowerCase().includes(lowerQuery) ||
      pet.breed.toLowerCase().includes(lowerQuery) ||
      pet.species.toLowerCase().includes(lowerQuery)
    );
  }
}