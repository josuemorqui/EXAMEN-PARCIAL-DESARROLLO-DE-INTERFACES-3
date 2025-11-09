import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'speciesIcon',
  standalone: true
})
export class SpeciesIconPipe implements PipeTransform {
  private iconMap: Record<string, string> = {
    'perro': '🐕',
    'gato': '🐈',
    'ave': '🦜',
    'otro': '🐾'
  };

  transform(species: string): string {
    return this.iconMap[species.toLowerCase()] || '🐾';
  }
}