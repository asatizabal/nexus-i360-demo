import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PatientApiService } from '../../../core/services/patient-api.service';

@Component({
  selector: 'app-patient-appointments',
  standalone: true,
  imports: [CommonModule, DatePipe, FormsModule],
  template: `
    <div class="patient-page">
      <div class="page-header">
        <h2><i class="fi fi-rr-calendar"></i> Mis Citas</h2>
        <button class="btn-new" (click)="showForm.set(true)">
          <i class="fi fi-rr-plus"></i> Pedir cita
        </button>
      </div>

      <!-- Filters -->
      <div class="filter-bar">
        @for (f of filters; track f.value) {
          <button [class.active]="activeFilter() === f.value" (click)="filterBy(f.value)">{{ f.label }}</button>
        }
      </div>

      @if (loading()) {
        <div class="loading">Cargando citas...</div>
      } @else if (items().length === 0) {
        <div class="empty">
          <i class="fi fi-rr-calendar-clock"></i>
          <p>No tienes citas {{ activeFilter() !== 'all' ? 'con este filtro' : 'programadas' }}.</p>
          <button class="btn-primary" (click)="showForm.set(true)">Solicitar primera cita</button>
        </div>
      } @else {
        <div class="list">
          @for (apt of items(); track apt.id) {
            <div class="card" [class.past]="apt.status === 'completed' || apt.status === 'cancelled'">
              <div class="card-top">
                <div class="specialty-icon">
                  <i class="fi fi-rr-stethoscope"></i>
                </div>
                <div class="card-info">
                  <h4>{{ apt.specialty }}</h4>
                  <p class="meta">{{ apt.type === 'general' ? 'Medicina General' : apt.type === 'specialist' ? 'Especialista' : apt.type === 'lab' ? 'Laboratorio' : apt.type === 'imaging' ? 'Imágenes' : apt.type }}</p>
                </div>
                <span class="status" [class]="'status-' + apt.status">{{ statusLabel(apt.status) }}</span>
              </div>
              <div class="card-details">
                <div class="detail"><i class="fi fi-rr-clock"></i> {{ apt.scheduled_at | date:'d MMM yyyy, h:mm a' }}</div>
                @if (apt.provider) {
                  <div class="detail"><i class="fi fi-rr-building"></i> {{ apt.provider.name }}</div>
                }
                @if (apt.notes) {
                  <div class="detail"><i class="fi fi-rr-document"></i> {{ apt.notes }}</div>
                }
              </div>
              @if (apt.status === 'scheduled' || apt.status === 'confirmed') {
                <div class="card-actions">
                  <button class="btn-outline btn-sm" (click)="openReschedule(apt)"><i class="fi fi-rr-refresh"></i> Reprogramar</button>
                  <button class="btn-danger btn-sm" (click)="cancelAppointment(apt)"><i class="fi fi-rr-cross-circle"></i> Cancelar</button>
                </div>
              }
            </div>
          }
        </div>
      }

      <!-- New appointment form -->
      @if (showForm()) {
        <div class="modal-overlay" (click)="showForm.set(false)">
          <div class="modal-card" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h3><i class="fi fi-rr-calendar-plus"></i> Solicitar Cita</h3>
              <button (click)="showForm.set(false)" class="btn-close"><i class="fi fi-rr-cross-small"></i></button>
            </div>
            <div class="modal-body">
              <div class="form-group">
                <label>Tipo de cita</label>
                <select [(ngModel)]="form.type">
                  <option value="">Seleccionar...</option>
                  <option value="general">Medicina General</option>
                  <option value="specialist">Especialista</option>
                  <option value="lab">Laboratorio</option>
                  <option value="imaging">Imágenes diagnósticas</option>
                </select>
              </div>
              <div class="form-group">
                <label>Especialidad</label>
                <input type="text" [(ngModel)]="form.specialty" placeholder="Ej: Cardiología, Pediatría...">
              </div>
              <div class="form-group">
                <label>Fecha y hora preferida</label>
                <input type="datetime-local" [(ngModel)]="form.preferred_date">
              </div>
              <div class="form-group">
                <label>Notas adicionales (opcional)</label>
                <textarea [(ngModel)]="form.notes" rows="3" placeholder="Describe el motivo de tu consulta..."></textarea>
              </div>
              @if (formError()) {
                <div class="alert-error">{{ formError() }}</div>
              }
              <button class="btn-primary full" (click)="submitAppointment()" [disabled]="submitting()">
                @if (submitting()) { <i class="fi fi-rr-spinner"></i> Solicitando... }
                @else { <i class="fi fi-rr-calendar-check"></i> Solicitar Cita }
              </button>
            </div>
          </div>
        </div>
      }

      <!-- Reschedule modal -->
      @if (rescheduleItem()) {
        <div class="modal-overlay" (click)="rescheduleItem.set(null)">
          <div class="modal-card" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h3><i class="fi fi-rr-refresh"></i> Reprogramar Cita</h3>
              <button (click)="rescheduleItem.set(null)" class="btn-close"><i class="fi fi-rr-cross-small"></i></button>
            </div>
            <div class="modal-body">
              <p class="info-text">Cita actual: <strong>{{ rescheduleItem().specialty }}</strong> — {{ rescheduleItem().scheduled_at | date:'d MMM yyyy, h:mm a' }}</p>
              <div class="form-group">
                <label>Nueva fecha y hora</label>
                <input type="datetime-local" [(ngModel)]="rescheduleDate">
              </div>
              <button class="btn-primary full" (click)="submitReschedule()" [disabled]="submitting()">
                @if (submitting()) { Reprogramando... }
                @else { Confirmar nueva fecha }
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .patient-page { padding: 1rem; max-width: 800px; margin: 0 auto; }
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;
      h2 { font-size: 1.2rem; color: #333; display: flex; align-items: center; gap: 0.5rem; margin: 0; i { color: #00b894; } }
    }
    .btn-new { padding: 0.5rem 1rem; background: linear-gradient(135deg, #00b894, #00796b); color: #fff; border: none; border-radius: 10px; font-size: 0.85rem; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 0.4rem; }
    .filter-bar { display: flex; gap: 0.5rem; overflow-x: auto; margin-bottom: 1rem;
      button { padding: 0.5rem 1rem; border: 1px solid #ddd; border-radius: 20px; background: #fff; color: #666; font-size: 0.8rem; cursor: pointer; white-space: nowrap;
        &.active { background: #00b894; color: #fff; border-color: #00b894; }
      }
    }
    .loading, .empty { text-align: center; padding: 3rem 1rem; color: #666;
      i { font-size: 3rem; color: #ddd; display: block; margin-bottom: 1rem; }
      p { margin: 0.5rem 0 1rem; }
    }
    .btn-primary { padding: 0.75rem 1.5rem; background: linear-gradient(135deg, #00b894, #00796b); color: #fff; border: none; border-radius: 10px; font-size: 0.9rem; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 0.5rem;
      &.full { width: 100%; }
      &:disabled { opacity: 0.7; }
    }
    .list { display: flex; flex-direction: column; gap: 0.75rem; }
    .card { background: #fff; border-radius: 12px; padding: 1rem; box-shadow: 0 2px 8px rgba(0,0,0,0.06);
      &.past { opacity: 0.6; }
    }
    .card-top { display: flex; align-items: center; gap: 0.75rem; }
    .specialty-icon { width: 40px; height: 40px; border-radius: 10px; background: #e0f2f1; display: flex; align-items: center; justify-content: center;
      i { color: #00796b; font-size: 1.1rem; }
    }
    .card-info { flex: 1;
      h4 { margin: 0; font-size: 0.95rem; color: #333; }
      .meta { margin: 0; font-size: 0.8rem; color: #999; }
    }
    .card-details { margin-top: 0.75rem; display: flex; flex-direction: column; gap: 0.35rem;
      .detail { font-size: 0.8rem; color: #666; display: flex; align-items: center; gap: 0.4rem;
        i { color: #999; width: 16px; }
      }
    }
    .card-actions { margin-top: 0.75rem; display: flex; gap: 0.5rem; border-top: 1px solid #f0f0f0; padding-top: 0.75rem; }
    .btn-outline { padding: 0.4rem 0.75rem; border: 1px solid #ddd; border-radius: 8px; background: #fff; color: #555; font-size: 0.8rem; cursor: pointer; display: flex; align-items: center; gap: 0.3rem;
      &:hover { border-color: #00b894; color: #00b894; }
    }
    .btn-danger { padding: 0.4rem 0.75rem; border: 1px solid #ffdede; border-radius: 8px; background: #fff; color: #d63031; font-size: 0.8rem; cursor: pointer; display: flex; align-items: center; gap: 0.3rem;
      &:hover { background: #fff0f0; }
    }
    .btn-sm { font-size: 0.78rem; }
    .status { font-size: 0.75rem; font-weight: 600; padding: 3px 10px; border-radius: 12px; white-space: nowrap; }
    .status-scheduled { background: #fff8e1; color: #f39c12; }
    .status-confirmed { background: #e0f7fa; color: #0093D1; }
    .status-completed { background: #e8f5e9; color: #1a8a4a; }
    .status-cancelled { background: #f5f5f5; color: #999; }
    .status-no_show { background: #fff0f0; color: #d63031; }

    .modal-overlay { position: fixed; inset: 0; z-index: 300; background: rgba(0,0,0,0.5); display: flex; align-items: flex-end; justify-content: center; }
    .modal-card { background: #fff; border-radius: 16px 16px 0 0; width: 100%; max-width: 500px; max-height: 85vh; overflow-y: auto; }
    .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 1rem 1.25rem; border-bottom: 1px solid #f0f0f0;
      h3 { margin: 0; font-size: 1.1rem; display: flex; align-items: center; gap: 0.5rem; i { color: #00b894; } }
    }
    .btn-close { background: none; border: none; font-size: 1.25rem; cursor: pointer; color: #999; }
    .modal-body { padding: 1.25rem; }
    .form-group { margin-bottom: 1rem;
      label { display: block; font-size: 0.8rem; font-weight: 600; color: #555; margin-bottom: 0.3rem; }
      input, select, textarea { width: 100%; padding: 0.7rem; border: 1px solid #ddd; border-radius: 8px; font-size: 0.9rem; box-sizing: border-box;
        &:focus { outline: none; border-color: #00b894; box-shadow: 0 0 0 2px rgba(0,184,148,0.1); }
      }
      textarea { resize: vertical; }
    }
    .alert-error { background: #fff0f0; color: #d63031; padding: 0.75rem; border-radius: 8px; font-size: 0.85rem; margin-bottom: 1rem; }
    .info-text { font-size: 0.9rem; color: #555; margin: 0 0 1rem; }
    @media (min-width: 600px) { .modal-card { border-radius: 16px; margin: auto; } }
  `],
})
export class PatientAppointmentsComponent implements OnInit {
  items = signal<any[]>([]);
  loading = signal(true);
  showForm = signal(false);
  submitting = signal(false);
  formError = signal<string | null>(null);
  rescheduleItem = signal<any>(null);
  rescheduleDate = '';
  activeFilter = signal('all');

  form = { type: '', specialty: '', preferred_date: '', notes: '' };

  filters = [
    { label: 'Todas', value: 'all' },
    { label: 'Próximas', value: 'upcoming' },
    { label: 'Confirmadas', value: 'confirmed' },
    { label: 'Completadas', value: 'completed' },
  ];

  constructor(private api: PatientApiService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    const params: Record<string, string> = {};
    if (this.activeFilter() === 'upcoming') params['upcoming'] = '1';
    else if (this.activeFilter() !== 'all') params['status'] = this.activeFilter();

    this.api.getAppointments(params).subscribe({
      next: (r: any) => { this.items.set(r.data || r); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  filterBy(value: string): void {
    this.activeFilter.set(value);
    this.load();
  }

  statusLabel(status: string): string {
    const map: Record<string, string> = { scheduled: 'Programada', confirmed: 'Confirmada', completed: 'Completada', cancelled: 'Cancelada', no_show: 'No asistió' };
    return map[status] ?? status;
  }

  submitAppointment(): void {
    this.formError.set(null);
    if (!this.form.type || !this.form.specialty || !this.form.preferred_date) {
      this.formError.set('Completa tipo, especialidad y fecha.');
      return;
    }
    this.submitting.set(true);
    this.api.createAppointment({ ...this.form, scheduled_at: this.form.preferred_date }).subscribe({
      next: () => {
        this.submitting.set(false);
        this.showForm.set(false);
        this.form = { type: '', specialty: '', preferred_date: '', notes: '' };
        this.load();
      },
      error: (err: any) => {
        this.submitting.set(false);
        this.formError.set(err.error?.message || 'Error al solicitar la cita.');
      },
    });
  }

  cancelAppointment(apt: any): void {
    if (!confirm('¿Cancelar esta cita?')) return;
    this.api.cancelAppointment(apt.id).subscribe({ next: () => this.load() });
  }

  openReschedule(apt: any): void {
    this.rescheduleItem.set(apt);
    this.rescheduleDate = '';
  }

  submitReschedule(): void {
    if (!this.rescheduleDate) return;
    this.submitting.set(true);
    this.api.rescheduleAppointment(this.rescheduleItem().id, { scheduled_at: this.rescheduleDate }).subscribe({
      next: () => { this.submitting.set(false); this.rescheduleItem.set(null); this.load(); },
      error: () => this.submitting.set(false),
    });
  }
}
