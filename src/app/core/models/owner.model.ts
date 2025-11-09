export interface Owner {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  dni: string;
  pets: string[];
  createdAt: Date;
}

export class OwnerClass implements Owner {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  dni: string;
  pets: string[];
  createdAt: Date;

  constructor(data: Partial<Owner>) {
    this.id = data.id || this.generateId();
    this.firstName = data.firstName || '';
    this.lastName = data.lastName || '';
    this.email = data.email || '';
    this.phone = data.phone || '';
    this.address = data.address || '';
    this.dni = data.dni || '';
    this.pets = data.pets || [];
    this.createdAt = data.createdAt || new Date();
  }

  private generateId(): string {
    return `OWN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  getFullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  addPet(petId: string): void {
    if (!this.pets.includes(petId)) {
      this.pets.push(petId);
    }
  }
}