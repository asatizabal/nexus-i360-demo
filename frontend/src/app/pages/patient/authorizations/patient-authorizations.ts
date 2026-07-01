import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PatientApiService } from '../../../core/services/patient-api.service';

@Component({
  selector: 'app-patient-authorizations',
  standalone: true,
  imports: [CommonModule, DatePipe, FormsModule],
  template: `
    <div class="patient-page">
      <div class="page-header">
        <h2><i class="fi fi-rr-checkbox"></i> Mis Autorizaciones</h2>
        <button class="btn-new" (click)="showRadicar.set(true)"><i class="fi fi-rr-plus"></i> Radicar</button>
      </div>

      <!-- Filters -->
      <div class="filter-bar">
        @for (f of filters; track f.value) {
          <button [class.active]="activeFilter() === f.value" (click)="filterBy(f.value)">{{ f.label }}</button>
        }
      </div>

      @if (loading()) {
        <div class="loading">Cargando autorizaciones...</div>
      } @else if (items().length === 0) {
        <div class="empty">No tienes autorizaciones {{ activeFilter() !== 'all' ? 'con estado ' + activeFilter() : '' }}.</div>
      } @else {
        <div class="auth-list">
          @for (auth of items(); track auth.id) {
            <div class="auth-card" (click)="selectItem(auth)">
              <div class="auth-top">
                <span class="auth-type">{{ auth.type }}</span>
                <span class="status" [class]="'status-' + auth.status">{{ auth.status }}</span>
              </div>
              <h4>{{ auth.service_description }}</h4>
              <p class="auth-meta">
                <span>{{ auth.diagnosis_description }}</span>
                <span>{{ auth.created_at | date:'d MMM yyyy' }}</span>
              </p>
              @if (auth.provider) {
                <p class="auth-provider"><i class="fi fi-rr-building"></i> {{ auth.provider.name }}</p>
              }
            </div>
          }
        </div>
      }

      <!-- Detail modal -->
      @if (selected()) {
        <div class="modal-overlay" (click)="selected.set(null)">
          <div class="modal-card" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h3>Detalle de Autorización</h3>
              <button (click)="selected.set(null)" class="btn-close"><i class="fi fi-rr-cross-small"></i></button>
            </div>
            <div class="modal-body">
              <div class="detail-grid">
                <div class="detail-item"><label>Código</label><span>{{ selected().code }}</span></div>
                <div class="detail-item"><label>Tipo</label><span>{{ selected().type }}</span></div>
                <div class="detail-item"><label>Estado</label><span class="status" [class]="'status-' + selected().status">{{ selected().status }}</span></div>
                <div class="detail-item full"><label>Servicio</label><span>{{ selected().service_description }}</span></div>
                <div class="detail-item full"><label>Diagnóstico</label><span>{{ selected().diagnosis_description }} ({{ selected().diagnosis_code }})</span></div>
                <div class="detail-item"><label>Creada</label><span>{{ selected().created_at | date:'d MMM yyyy' }}</span></div>
                <div class="detail-item"><label>Vence</label><span>{{ selected().expires_at ? (selected().expires_at | date:'d MMM yyyy') : 'Sin definir' }}</span></div>
              </div>

              <!-- IA Explain button -->
              <button class="btn-ai" (click)="explainWithAI()" [disabled]="loadingAI()">
                @if (loadingAI()) { <i class="fi fi-rr-spinner"></i> Analizando... }
                @else { <i class="fi fi-rr-brain"></i> IA Explica esta autorización }
              </button>

              @if (aiExplanation()) {
                <div class="ai-box">
                  <div class="ai-header"><i class="fi fi-rr-brain"></i> Explicación IA</div>
                  <p>{{ aiExplanation() }}</p>
                </div>
              }
            </div>
          </div>
        </div>
      }

      <!-- Radicar autorización modal -->
      @if (showRadicar()) {
        <div class="modal-overlay" (click)="showRadicar.set(false)">
          <div class="modal-card" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h3><i class="fi fi-rr-file-add"></i> Radicar Autorización</h3>
              <button (click)="showRadicar.set(false)" class="btn-close"><i class="fi fi-rr-cross-small"></i></button>
            </div>
            <div class="modal-body">
              <div class="form-group">
                <label>Tipo de servicio</label>
                <select [(ngModel)]="radicarForm.type">
                  <option value="">Seleccionar...</option>
                  <option value="consulta">Consulta</option>
                  <option value="procedimiento">Procedimiento</option>
                  <option value="hospitalizacion">Hospitalización</option>
                  <option value="medicamento">Medicamento</option>
                  <option value="laboratorio">Laboratorio</option>
                </select>
              </div>
              <div class="form-group">
                <label>Descripción del servicio</label>
                <textarea [(ngModel)]="radicarForm.service_description" rows="3" placeholder="Describe el servicio que necesitas..."></textarea>
              </div>
              <div class="form-group">
                <label>Código diagnóstico (CIE-10)</label>
                <input type="text" [(ngModel)]="radicarForm.diagnosis_code" placeholder="Ej: I10, E11">
              </div>
              <div class="form-group">
                <label>Descripción del diagnóstico</label>
                <input type="text" [(ngModel)]="radicarForm.diagnosis_description" placeholder="Ej: Hipertensión arterial">
              </div>
              <div class="form-group">
                <label>Notas adicionales (opcional)</label>
                <textarea [(ngModel)]="radicarForm.notes" rows="2" placeholder="Información adicional..."></textarea>
              </div>
              @if (radicarError()) {
                <div class="alert-error">{{ radicarError() }}</div>
              }
              @if (radicarSuccess()) {
                <div class="alert-success">{{ radicarSuccess() }}</div>
              }
              <button class="btn-ai full" (click)="submitRadicar()" [disabled]="radicarSubmitting()">
                @if (radicarSubmitting()) { <i class="fi fi-rr-spinner"></i> Radicando... }
                @else { <i class="fi fi-rr-file-add"></i> Radicar Autorización }
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .patient-page { padding: 1rem; max-width: 800px; margin: 0 auto; }
    .page-header { margin-bottom: 1rem; display: flex; justify-content: space-between; align-items: center;
      h2 { font-size: 1.2rem; color: #333; display: flex; align-items: center; gap: 0.5rem; margin: 0;
        i { color: #00b894; }
      }
    }
    .filter-bar { display: flex; gap: 0.5rem; overflow-x: auto; margin-bottom: 1rem; padding-bottom: 0.25rem;
      button { padding: 0.5rem 1rem; border: 1px solid #ddd; border-radius: 20px; background: #fff; color: #666; font-size: 0.8rem; cursor: pointer; white-space: nowrap;
        &.active { background: #00b894; color: #fff; border-color: #00b894; }
      }
    }
    .loading, .empty { text-align: center; padding: 3rem 1rem; color: #666; }
    .auth-list { display: flex; flex-direction: column; gap: 0.75rem; }
    .auth-card {
      background: #fff; border-radius: 12px; padding: 1rem; box-shadow: 0 2px 8px rgba(0,0,0,0.06); cursor: pointer; transition: box-shadow 0.2s;
      &:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.1); }
      h4 { margin: 0.5rem 0 0.25rem; font-size: 0.95rem; color: #333; }
    }
    .auth-top { display: flex; justify-content: space-between; align-items: center; }
    .auth-type { font-size: 0.75rem; font-weight: 600; color: #00796b; text-transform: uppercase; }
    .auth-meta { font-size: 0.8rem; color: #999; display: flex; justify-content: space-between; margin: 0; }
    .auth-provider { font-size: 0.8rem; color: #666; margin: 0.25rem 0 0; display: flex; align-items: center; gap: 0.25rem; }
    .status { font-size: 0.75rem; font-weight: 600; padding: 3px 10px; border-radius: 12px; }
    .status-pending { background: #fff8e1; color: #f39c12; }
    .status-approved { background: #e8f5e9; color: #1a8a4a; }
    .status-denied { background: #fff0f0; color: #d63031; }
    .status-expired { background: #f5f5f5; color: #999; }
    .status-cancelled { background: #f5f5f5; color: #999; }

    .modal-overlay { position: fixed; inset: 0; z-index: 300; background: rgba(0,0,0,0.5); display: flex; align-items: flex-end; justify-content: center; }
    .modal-card { background: #fff; border-radius: 16px 16px 0 0; width: 100%; max-width: 600px; max-height: 85vh; overflow-y: auto; }
    .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 1rem 1.25rem; border-bottom: 1px solid #f0f0f0;
      h3 { margin: 0; font-size: 1.1rem; }
    }
    .btn-close { background: none; border: none; font-size: 1.25rem; cursor: pointer; color: #999; }
    .modal-body { padding: 1.25rem; }
    .detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1.25rem; }
    .detail-item { display: flex; flex-direction: column; gap: 2px;
      label { font-size: 0.75rem; color: #999; text-transform: uppercase; }
      span { font-size: 0.9rem; color: #333; }
      &.full { grid-column: 1 / -1; }
    }
    .btn-ai {
      width: 100%; padding: 0.75rem; background: linear-gradient(135deg, #00b894, #00796b); color: #fff; border: none; border-radius: 10px;
      font-size: 0.9rem; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 0.5rem;
      &:disabled { opacity: 0.7; }
    }
    .ai-box {
      margin-top: 1rem; background: #f0fdf4; border: 1px solid #b2dfdb; border-radius: 10px; padding: 1rem;
      .ai-header { font-weight: 600; color: #00796b; font-size: 0.85rem; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem; }
      p { margin: 0; font-size: 0.9rem; line-height: 1.6; color: #333; white-space: pre-line; }
    }
    .btn-new { padding: 0.5rem 1rem; background: linear-gradient(135deg, #00b894, #00796b); color: #fff; border: none; border-radius: 10px; font-size: 0.85rem; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 0.4rem; }
    .form-group { margin-bottom: 1rem;
      label { display: block; font-size: 0.8rem; font-weight: 600; color: #555; margin-bottom: 0.3rem; }
      input, select, textarea { width: 100%; padding: 0.7rem; border: 1px solid #ddd; border-radius: 8px; font-size: 0.9rem; box-sizing: border-box;
        &:focus { outline: none; border-color: #00b894; box-shadow: 0 0 0 2px rgba(0,184,148,0.1); }
      }
      textarea { resize: vertical; }
    }
    .full { width: 100%; }
    .alert-error { background: #fff0f0; color: #d63031; padding: 0.75rem; border-radius: 8px; font-size: 0.85rem; margin-bottom: 1rem; }
    .alert-success { background: #e8f5e9; color: #1a8a4a; padding: 0.75rem; border-radius: 8px; font-size: 0.85rem; margin-bottom: 1rem; }
    @media (min-width: 600px) { .modal-card { border-radius: 16px; margin: auto; } }
  `],
})
export class PatientAuthorizationsComponent implements OnInit {
  items = signal<any[]>([]);
  loading = signal(true);
  selected = signal<any>(null);
  aiExplanation = signal<string | null>(null);
  loadingAI = signal(false);
  activeFilter = signal('all');
  showRadicar = signal(false);
  radicarSubmitting = signal(false);
  radicarError = signal<string | null>(null);
  radicarSuccess = signal<string | null>(null);
  radicarForm = { type: '', service_description: '', diagnosis_code: '', diagnosis_description: '', notes: '' };

  filters = [
    { label: 'Todas', value: 'all' },
    { label: 'Pendientes', value: 'pending' },
    { label: 'Aprobadas', value: 'approved' },
    { label: 'Rechazadas', value: 'denied' },
  ];

  constructor(private patientApi: PatientApiService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    const params: Record<string, string> = {};
    if (this.activeFilter() !== 'all') params['status'] = this.activeFilter();

    this.patientApi.getAuthorizations(params).subscribe({
      next: (r: any) => { this.items.set(r.data || r); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  filterBy(value: string): void {
    this.activeFilter.set(value);
    this.load();
  }

  selectItem(item: any): void {
    this.selected.set(item);
    this.aiExplanation.set(null);
  }

  explainWithAI(): void {
    if (!this.selected()) return;
    this.loadingAI.set(true);
    this.patientApi.explainAuthorization(this.selected().id).subscribe({
      next: (r: any) => {
        this.aiExplanation.set((r.data ?? r).explanation);
        this.loadingAI.set(false);
      },
      error: () => { this.loadingAI.set(false); this.aiExplanation.set('No se pudo obtener la explicación. Intenta más tarde.'); },
    });
  }

  submitRadicar(): void {
    this.radicarError.set(null);
    this.radicarSuccess.set(null);
    if (!this.radicarForm.type || !this.radicarForm.service_description || !this.radicarForm.diagnosis_code || !this.radicarForm.diagnosis_description) {
      this.radicarError.set('Completa todos los campos obligatorios.');
      return;
    }
    this.radicarSubmitting.set(true);
    this.patientApi.createAuthorization(this.radicarForm).subscribe({
      next: (r: any) => {
        this.radicarSubmitting.set(false);
        const code = (r.data ?? r)?.code || '';
        this.radicarSuccess.set('Autorización radicada exitosamente' + (code ? ': ' + code : '') + '.');
        this.radicarForm = { type: '', service_description: '', diagnosis_code: '', diagnosis_description: '', notes: '' };
        this.load();
        setTimeout(() => this.showRadicar.set(false), 2000);
      },
      error: (err: any) => {
        this.radicarSubmitting.set(false);
        this.radicarError.set(err.error?.message || 'Error al radicar. Intenta de nuevo.');
      },
    });
  }
}
