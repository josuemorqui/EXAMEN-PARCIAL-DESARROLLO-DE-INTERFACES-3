import { Pipe, PipeTransform } from '@angular/core';
import { Pet } from '../../core/models/pet.model';

@Pipe({
  name: 'filterPets',
  standalone: true
})
export class FilterPetsPipe implements PipeTransform {
  transform(pets: Pet[], searchTerm: string): Pet[] {
    if (!pets || !searchTerm) {
      return pets;
    }
    
    const term = searchTerm.toLowerCase();
    return pets.filter(pet =>
      pet.name.toLowerCase().includes(term) ||
      pet.breed.toLowerCase().includes(term) ||
      pet.species.toLowerCase().includes(term)
    );
  }
}