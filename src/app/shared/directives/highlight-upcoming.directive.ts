import { Directive, ElementRef, Input, OnInit, Renderer2 } from '@angular/core';

@Directive({
  selector: '[appHighlightUpcoming]',
  standalone: true
})
export class HighlightUpcomingDirective implements OnInit {
  @Input() appHighlightUpcoming!: Date;  
  @Input() appointmentTime!: string;

  constructor(
    private el: ElementRef,
    private renderer: Renderer2
  ) {}

  ngOnInit(): void {
    this.checkAndHighlight();
  }

  private checkAndHighlight(): void {
    if (!this.appHighlightUpcoming || !this.appointmentTime) return;

    const appointmentDateTime = new Date(this.appHighlightUpcoming);  // ← Cambiado
    const [hours, minutes] = this.appointmentTime.split(':').map(Number);
    appointmentDateTime.setHours(hours, minutes);

    const now = new Date();
    const hoursUntilAppointment = (appointmentDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (hoursUntilAppointment > 0 && hoursUntilAppointment <= 24) {
      this.renderer.setStyle(this.el.nativeElement, 'border-left', '4px solid #ff9800');
      this.renderer.setStyle(this.el.nativeElement, 'background-color', '#fff3e0');
    } else if (hoursUntilAppointment > 24 && hoursUntilAppointment <= 72) {
      this.renderer.setStyle(this.el.nativeElement, 'border-left', '4px solid #2196f3');
      this.renderer.setStyle(this.el.nativeElement, 'background-color', '#e3f2fd');
    }
  }
}