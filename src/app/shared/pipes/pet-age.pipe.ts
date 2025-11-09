import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'petAge',
  standalone: true
})
export class PetAgePipe implements PipeTransform {
  transform(birthDate: Date | string): string {
    const birth = new Date(birthDate);
    const today = new Date();
    
    let years = today.getFullYear() - birth.getFullYear();
    let months = today.getMonth() - birth.getMonth();
    
    if (months < 0) {
      years--;
      months += 12;
    }
    
    if (years === 0) {
      return months === 1 ? '1 mes' : `${months} meses`;
    } else if (years === 1) {
      return months === 0 ? '1 año' : `1 año y ${months} ${months === 1 ? 'mes' : 'meses'}`;
    } else {
      return months === 0 ? `${years} años` : `${years} años y ${months} ${months === 1 ? 'mes' : 'meses'}`;
    }
  }
}