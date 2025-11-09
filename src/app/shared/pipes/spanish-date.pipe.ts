import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'spanishDate',
  standalone: true
})
export class SpanishDatePipe implements PipeTransform {
  private months = [
    'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
    'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
  ];

  private days = [
    'domingo', 'lunes', 'martes', 'miércoles', 
    'jueves', 'viernes', 'sábado'
  ];

  transform(date: Date | string, format: 'short' | 'long' | 'full' = 'short'): string {
    const d = new Date(date);
    
    const day = d.getDate();
    const month = this.months[d.getMonth()];
    const year = d.getFullYear();
    const dayName = this.days[d.getDay()];
    
    switch (format) {
      case 'short':
        return `${day}/${d.getMonth() + 1}/${year}`;
      case 'long':
        return `${day} de ${month} de ${year}`;
      case 'full':
        return `${dayName}, ${day} de ${month} de ${year}`;
      default:
        return `${day}/${d.getMonth() + 1}/${year}`;
    }
  }
}