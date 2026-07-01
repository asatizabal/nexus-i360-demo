import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { PatientApiService } from '../../../core/services/patient-api.service';

@Component({
  selector: 'app-patient-alerts',
  standalone: true,
  imports: [CommonModule, DatePipe],
  template: `
    <div class="patient-page">
      <div class="page-header">
        <h2><i class="fi fi-rr-bell"></i> Alertas Clínicas</h2>
        @if (unreadCount() > 0) {
          <button class="btn-mark-all" (click)="markAllRead()">
            <i class="fi fi-rr-check-double"></i> Marcar todas leídas
          </button>
        }
      </div>

      @if (loading()) {
        <div class="loading">Cargando alertas...</div>
      } @else if (items().length === 0) {
        <div class="empty">
          <i class="fi fi-rr-bell-slash" style="font-size: 2rem; color: #ccc;"></i>
          <p>No tienes alertas por el momento</p>
        </div>
      } @else {
        <div class="alerts-list">
          @for (a of items(); track a.id) {
            <div class="alert-card" [class.unread]="!a.is_read" [class]="'priority-border-' + a.priority" (click)="markRead(a)">
              <div class="alert-icon-wrap" [class]="'icon-' + a.priority">
                <i [class]="typeIcon(a.type)"></i>
              </div>
              <div class="alert-content">
                <div class="alert-top">
                  <span class="alert-title">{{ a.title }}</span>
                  @if (!a.is_read) { <span class="unread-dot"></span> }
                </div>
                <p class="alert-message">{{ a.message }}</p>
                <div class="alert-meta">
                  <span class="type-tag">{{ typeLabel(a.type) }}</span>
                  <span class="priority-tag" [class]="'ptag-' + a.priority">{{ a.priority }}</span>
                  <span class="alert-date">{{ a.created_at | date:'d MMM yyyy, HH:mm' }}</span>
                </div>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .patient-page { padding: 1rem; max-width: 800px; margin: 0 auto; }
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;
      h2 { font-size: 1.2rem; color: #333; display: flex; align-items: center; gap: 0.5rem; margin: 0; i { color: #00b894; } }
    }
    .btn-mark-all { padding: 0.4rem 0.75rem; background: #f0fdf4; color: #00796b; border: 1px solid #b2dfdb; border-radius: 8px; font-size: 0.8rem; cursor: pointer; display: flex; align-items: center; gap: 0.25rem; }
    .loading, .empty { text-align: center; padding: 3rem 1rem; color: #666; p { margin: 0.5rem 0; } }

    .alerts-list { display: flex; flex-direction: column; gap: 0.5rem; }
    .alert-card { display: flex; gap: 0.75rem; background: #fff; border-radius: 12px; padding: 0.85rem; box-shadow: 0 2px 6px rgba(0,0,0,0.04); border-left: 4px solid transparent; cursor: pointer; transition: background 0.2s;
      &.unread { background: #f0fdf4; }
      &.priority-border-critical { border-left-color: #c62828; }
      &.priority-border-warning { border-left-color: #f57f17; }
      &.priority-border-info { border-left-color: #1565c0; }
    }
    .alert-icon-wrap { width: 40px; height: 40px; border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0;
      &.icon-critical { background: #ffebee; color: #c62828; }
      &.icon-warning { background: #fff8e1; color: #f57f17; }
      &.icon-info { background: #e3f2fd; color: #1565c0; }
    }
    .alert-content { flex: 1; min-width: 0; }
    .alert-top { display: flex; align-items: center; gap: 0.5rem; }
    .alert-title { font-size: 0.9rem; font-weight: 600; color: #333; }
    .unread-dot { width: 8px; height: 8px; border-radius: 50%; background: #00b894; flex-shrink: 0; }
    .alert-message { margin: 0.25rem 0 0.5rem; font-size: 0.8rem; color: #555; line-height: 1.4; }
    .alert-meta { display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap; }
    .type-tag { font-size: 0.7rem; padding: 2px 6px; background: #f0f0f0; border-radius: 8px; color: #666; }
    .priority-tag { font-size: 0.7rem; padding: 2px 6px; border-radius: 8px; font-weight: 600; text-transform: capitalize; }
    .ptag-critical { background: #ffebee; color: #c62828; }
    .ptag-warning { background: #fff8e1; color: #f57f17; }
    .ptag-info { background: #e3f2fd; color: #1565c0; }
    .alert-date { font-size: 0.7rem; color: #999; }
  `],
})
export class PatientAlertsComponent implements OnInit {
  items = signal<any[]>([]);
  loading = signal(true);
  unreadCount = signal(0);

  constructor(private patientApi: PatientApiService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    this.patientApi.getAlerts().subscribe({
      next: (r: any) => {
        const data = r.data || r;
        this.items.set(data);
        this.unreadCount.set(data.filter((a: any) => !a.is_read).length);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  markRead(alert: any): void {
    if (alert.is_read) return;
    this.patientApi.markAlertRead(alert.id).subscribe({
      next: () => {
        alert.is_read = true;
        this.unreadCount.update((v) => Math.max(0, v - 1));
      },
    });
  }

  markAllRead(): void {
    this.patientApi.markAllAlertsRead().subscribe({
      next: () => {
        this.items().forEach((a) => (a.is_read = true));
        this.unreadCount.set(0);
      },
    });
  }

  typeIcon(type: string): string {
    const m: Record<string, string> = {
      authorization: 'fi fi-rr-file-check', medication: 'fi fi-rr-medicine',
      appointment: 'fi fi-rr-calendar', clinical: 'fi fi-rr-heart-rate',
      wallet: 'fi fi-rr-wallet', system: 'fi fi-rr-info',
    };
    return m[type] || 'fi fi-rr-bell';
  }

  typeLabel(type: string): string {
    const m: Record<string, string> = {
      authorization: 'Autorización', medication: 'Medicamento',
      appointment: 'Cita', clinical: 'Clínica',
      wallet: 'Wallet', system: 'Sistema',
    };
    return m[type] || type;
  }
}
