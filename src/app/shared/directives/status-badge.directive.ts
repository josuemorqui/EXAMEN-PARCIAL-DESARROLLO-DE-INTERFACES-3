import { Directive, ElementRef, Input, OnInit, Renderer2 } from '@angular/core';
import { AppointmentStatus } from '../../core/models/appointment.model';

@Directive({
  selector: '[appStatusBadge]',
  standalone: true
})
export class StatusBadgeDirective implements OnInit {
  @Input() appStatusBadge!: AppointmentStatus;

  private statusStyles: Record<AppointmentStatus, { bg: string; text: string }> = {
    'pendiente': { bg: '#fff3e0', text: '#e65100' },
    'confirmada': { bg: '#e3f2fd', text: '#0d47a1' },
    'completada': { bg: '#e8f5e9', text: '#1b5e20' },
    'cancelada': { bg: '#ffebee', text: '#b71c1c' }
  };

  constructor(
    private el: ElementRef,
    private renderer: Renderer2
  ) {}

  ngOnInit(): void {
    this.applyStyles();
  }

  private applyStyles(): void {
    if (!this.appStatusBadge) return;

    const styles = this.statusStyles[this.appStatusBadge];
    if (styles) {
      this.renderer.setStyle(this.el.nativeElement, 'background-color', styles.bg);
      this.renderer.setStyle(this.el.nativeElement, 'color', styles.text);
      this.renderer.setStyle(this.el.nativeElement, 'padding', '4px 12px');
      this.renderer.setStyle(this.el.nativeElement, 'border-radius', '12px');
      this.renderer.setStyle(this.el.nativeElement, 'font-size', '12px');
      this.renderer.setStyle(this.el.nativeElement, 'font-weight', '600');
      this.renderer.setStyle(this.el.nativeElement, 'display', 'inline-block');
    }
  }
}