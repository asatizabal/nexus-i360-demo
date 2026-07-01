import { Component, Input } from '@angular/core';
import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';

@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header">
      <div>
        <h1>{{ title }}</h1>
        @if (subtitle) { <p>{{ subtitle }}</p> }
      </div>
      <ng-content></ng-content>
    </div>
  `,
  styles: [`
    .page-header {
      display: flex; align-items: center; justify-content: space-between;
      margin-bottom: 1.5rem;
      h1 { margin: 0; font-size: 1.4rem; color: #222; }
      p { margin: 0.25rem 0 0; font-size: 0.85rem; color: #777; }
    }
  `],
})
export class PageHeaderComponent {
  @Input() title = '';
  @Input() subtitle = '';
}

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `<span class="badge" [attr.data-status]="status">{{ label || status }}</span>`,
  styles: [`
    .badge {
      padding: 0.2rem 0.6rem; border-radius: 12px; font-size: 0.75rem; font-weight: 600; display: inline-block;
      &[data-status="approved"],&[data-status="resolved"],&[data-status="completed"],&[data-status="dispensed"],&[data-status="confirmed"]
        { background: #e6f9ed; color: #1a8a4a; }
      &[data-status="pending"],&[data-status="scheduled"],&[data-status="open"],&[data-status="processing"]
        { background: #fff8e6; color: #b38600; }
      &[data-status="declined"],&[data-status="denied"],&[data-status="cancelled"],&[data-status="no_show"]
        { background: #ffe6e6; color: #cc0000; }
      &[data-status="expired"],&[data-status="closed"]
        { background: #f0f0f0; color: #666; }
      &[data-status="in_progress"]
        { background: #e6f0ff; color: #0066cc; }
      &[data-status="escalated"],&[data-status="critica"]
        { background: #ffe6e6; color: #FF171F; }
    }
  `],
})
export class StatusBadgeComponent {
  @Input() status = '';
  @Input() label = '';
}
