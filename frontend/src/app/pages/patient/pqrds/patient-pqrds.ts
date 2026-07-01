import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PatientApiService } from '../../../core/services/patient-api.service';

@Component({
  selector: 'app-patient-pqrds',
  standalone: true,
  imports: [CommonModule, DatePipe, FormsModule],
  template: `
    <div class="patient-page">
      <div class="page-header">
        <h2><i class="fi fi-rr-envelope"></i> Mis PQRD</h2>
        <button class="btn-new" (click)="showForm.set(true)">
          <i class="fi fi-rr-plus"></i> Nueva solicitud
        </button>
      </div>

      @if (loading()) {
        <div class="loading">Cargando solicitudes...</div>
      } @else if (items().length === 0 && !showForm()) {
        <div class="empty">
          <i class="fi fi-rr-inbox" style="font-size: 2rem; color: #ccc;"></i>
          <p>No tienes solicitudes aún</p>
          <button class="btn-primary-sm" (click)="showForm.set(true)">Crear primera solicitud</button>
        </div>
      } @else {
        <!-- List -->
        @if (!showForm()) {
          <div class="pqrd-list">
            @for (p of items(); track p.id) {
              <div class="pqrd-card" (click)="selectItem(p)">
                <div class="pqrd-top">
                  <span class="ticket">{{ p.ticket_number }}</span>
                  <span class="status" [class]="'status-' + p.status">{{ p.status }}</span>
                </div>
                <h4>{{ p.subject }}</h4>
                <div class="pqrd-meta">
                  <span class="type-badge" [class]="'type-' + p.type">{{ p.type }}</span>
                  <span class="priority-badge" [class]="'priority-' + p.priority">{{ p.priority }}</span>
                  <span>{{ p.created_at | date:'d MMM yyyy' }}</span>
                </div>
                <!-- Tracking steps -->
                <div class="tracking">
                  <div class="track-step" [class.done]="true"><div class="dot"></div> Creada</div>
                  <div class="track-step" [class.done]="p.status !== 'open'"><div class="dot"></div> En proceso</div>
                  <div class="track-step" [class.done]="p.status === 'resolved' || p.status === 'closed'"><div class="dot"></div> Resuelta</div>
                </div>
              </div>
            }
          </div>
        }
      }

      <!-- New PQRD form -->
      @if (showForm()) {
        <div class="form-card">
          <h3>Nueva solicitud</h3>
          @if (formError()) {
            <div class="alert alert-error">{{ formError() }}</div>
          }
          <div class="form-group">
            <label>Asunto</label>
            <input type="text" [(ngModel)]="form.subject" placeholder="Describe brevemente tu solicitud" />
          </div>
          <div class="form-group">
            <label>Descripción detallada</label>
            <textarea [(ngModel)]="form.description" rows="5" placeholder="Explica tu situación..."></textarea>
          </div>
          <div class="form-group">
            <label>Adjuntos (fotos, documentos, audio)</label>
            <input type="file" (change)="onFilesSelected($event)" multiple accept="image/*,application/pdf,video/*,audio/*" />
            @if (files().length > 0) {
              <div class="file-list">
                @for (f of files(); track f.name) {
                  <span class="file-tag">{{ f.name }}</span>
                }
              </div>
            }
          </div>
          <div class="form-actions">
            <button class="btn-cancel" (click)="cancelForm()">Cancelar</button>
            <button class="btn-primary-sm" (click)="submitPqrd()" [disabled]="saving() || !form.subject || !form.description">
              @if (saving()) { Enviando... } @else { <i class="fi fi-rr-paper-plane"></i> Enviar }
            </button>
          </div>
        </div>
      }

      <!-- Detail modal -->
      @if (selected()) {
        <div class="modal-overlay" (click)="selected.set(null)">
          <div class="modal-card" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h3>{{ selected().ticket_number }}</h3>
              <button (click)="selected.set(null)" class="btn-close"><i class="fi fi-rr-cross-small"></i></button>
            </div>
            <div class="modal-body">
              <div class="detail-grid">
                <div class="detail-item"><label>Tipo</label><span class="type-badge" [class]="'type-' + selected().type">{{ selected().type }}</span></div>
                <div class="detail-item"><label>Prioridad</label><span class="priority-badge" [class]="'priority-' + selected().priority">{{ selected().priority }}</span></div>
                <div class="detail-item"><label>Estado</label><span class="status" [class]="'status-' + selected().status">{{ selected().status }}</span></div>
                <div class="detail-item"><label>Categoría</label><span>{{ selected().category }}</span></div>
                <div class="detail-item full"><label>Asunto</label><span>{{ selected().subject }}</span></div>
                <div class="detail-item full"><label>Descripción</label><span>{{ selected().description }}</span></div>
              </div>
              @if (selected().resolution) {
                <div class="resolution-box">
                  <h4>Resolución</h4>
                  <p>{{ selected().resolution }}</p>
                </div>
              }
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
    .btn-new { padding: 0.5rem 1rem; background: #00b894; color: #fff; border: none; border-radius: 8px; font-size: 0.85rem; cursor: pointer; display: flex; align-items: center; gap: 0.25rem; }
    .loading, .empty { text-align: center; padding: 3rem 1rem; color: #666; p { margin: 0.5rem 0; } }
    .btn-primary-sm { padding: 0.5rem 1.25rem; background: #00b894; color: #fff; border: none; border-radius: 8px; font-size: 0.85rem; cursor: pointer; display: inline-flex; align-items: center; gap: 0.25rem;
      &:disabled { opacity: 0.6; cursor: not-allowed; }
    }
    .pqrd-list { display: flex; flex-direction: column; gap: 0.75rem; }
    .pqrd-card { background: #fff; border-radius: 12px; padding: 1rem; box-shadow: 0 2px 8px rgba(0,0,0,0.06); cursor: pointer;
      h4 { margin: 0.5rem 0 0.25rem; font-size: 0.95rem; color: #333; }
    }
    .pqrd-top { display: flex; justify-content: space-between; align-items: center; }
    .ticket { font-size: 0.75rem; font-weight: 600; color: #00796b; }
    .pqrd-meta { display: flex; gap: 0.5rem; align-items: center; font-size: 0.75rem; color: #999; flex-wrap: wrap; }
    .type-badge { padding: 2px 8px; border-radius: 10px; font-size: 0.7rem; font-weight: 600; }
    .type-peticion { background: #e3f2fd; color: #1565c0; }
    .type-queja { background: #fff3e0; color: #e65100; }
    .type-reclamo { background: #fce4ec; color: #c62828; }
    .type-denuncia { background: #f3e5f5; color: #6a1b9a; }
    .type-sugerencia { background: #e8f5e9; color: #2e7d32; }
    .priority-badge { padding: 2px 8px; border-radius: 10px; font-size: 0.7rem; font-weight: 600; }
    .priority-baja { background: #e8f5e9; color: #2e7d32; }
    .priority-media { background: #fff8e1; color: #f57f17; }
    .priority-alta { background: #fff3e0; color: #e65100; }
    .priority-critica { background: #ffebee; color: #c62828; }
    .status { font-size: 0.75rem; font-weight: 600; padding: 3px 10px; border-radius: 12px; }
    .status-open { background: #e3f2fd; color: #1565c0; }
    .status-in_progress { background: #fff8e1; color: #f57f17; }
    .status-resolved { background: #e8f5e9; color: #2e7d32; }
    .status-closed { background: #f5f5f5; color: #999; }
    .status-escalated { background: #fce4ec; color: #c62828; }
    .tracking { display: flex; gap: 0; margin-top: 0.75rem; align-items: center; }
    .track-step { display: flex; align-items: center; gap: 0.25rem; font-size: 0.7rem; color: #ccc; flex: 1; position: relative;
      &.done { color: #00b894; .dot { background: #00b894; } }
      &::after { content: ''; flex: 1; height: 2px; background: #e0e0e0; margin-left: 0.25rem; }
      &:last-child::after { display: none; }
    }
    .dot { width: 10px; height: 10px; border-radius: 50%; background: #e0e0e0; flex-shrink: 0; }
    .form-card { background: #fff; border-radius: 12px; padding: 1.25rem; box-shadow: 0 2px 8px rgba(0,0,0,0.06);
      h3 { margin: 0 0 1rem; font-size: 1.1rem; }
    }
    .form-group { margin-bottom: 1rem;
      label { display: block; font-size: 0.85rem; font-weight: 500; color: #333; margin-bottom: 0.375rem; }
      input, textarea, select { width: 100%; padding: 0.75rem; border: 1px solid #ddd; border-radius: 8px; font-size: 0.9rem; box-sizing: border-box;
        &:focus { outline: none; border-color: #00b894; box-shadow: 0 0 0 3px rgba(0,184,148,0.15); }
      }
      textarea { resize: vertical; font-family: inherit; }
    }
    .file-list { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.5rem; }
    .file-tag { background: #f0f0f0; padding: 0.25rem 0.75rem; border-radius: 12px; font-size: 0.75rem; color: #555; }
    .form-actions { display: flex; gap: 0.75rem; justify-content: flex-end; }
    .btn-cancel { padding: 0.5rem 1rem; background: #f0f0f0; color: #666; border: none; border-radius: 8px; cursor: pointer; }
    .alert-error { background: #fff0f0; color: #d63031; border: 1px solid #ffd0d0; padding: 0.75rem; border-radius: 8px; font-size: 0.85rem; margin-bottom: 1rem; }
    .modal-overlay { position: fixed; inset: 0; z-index: 300; background: rgba(0,0,0,0.5); display: flex; align-items: flex-end; justify-content: center; }
    .modal-card { background: #fff; border-radius: 16px 16px 0 0; width: 100%; max-width: 600px; max-height: 85vh; overflow-y: auto; }
    .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 1rem 1.25rem; border-bottom: 1px solid #f0f0f0; h3 { margin: 0; font-size: 1rem; } }
    .btn-close { background: none; border: none; font-size: 1.25rem; cursor: pointer; color: #999; }
    .modal-body { padding: 1.25rem; }
    .detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1rem; }
    .detail-item { display: flex; flex-direction: column; gap: 2px;
      label { font-size: 0.75rem; color: #999; text-transform: uppercase; }
      span { font-size: 0.9rem; color: #333; }
      &.full { grid-column: 1 / -1; }
    }
    .resolution-box { background: #f0fdf4; border: 1px solid #b2dfdb; border-radius: 10px; padding: 1rem;
      h4 { margin: 0 0 0.5rem; font-size: 0.9rem; color: #00796b; }
      p { margin: 0; font-size: 0.9rem; color: #333; }
    }
    @media (min-width: 600px) { .modal-card { border-radius: 16px; margin: auto; } }
  `],
})
export class PatientPqrdsComponent implements OnInit {
  items = signal<any[]>([]);
  loading = signal(true);
  showForm = signal(false);
  selected = signal<any>(null);
  saving = signal(false);
  formError = signal<string | null>(null);
  files = signal<File[]>([]);
  form = { subject: '', description: '' };

  constructor(private patientApi: PatientApiService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    this.patientApi.getPqrds().subscribe({
      next: (r: any) => { this.items.set(r.data || r); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  selectItem(item: any): void { this.selected.set(item); }

  onFilesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files) this.files.set(Array.from(input.files));
  }

  cancelForm(): void {
    this.showForm.set(false);
    this.form = { subject: '', description: '' };
    this.files.set([]);
    this.formError.set(null);
  }

  submitPqrd(): void {
    this.saving.set(true);
    this.formError.set(null);

    const fd = new FormData();
    fd.append('subject', this.form.subject);
    fd.append('description', this.form.description);
    this.files().forEach((f) => fd.append('attachments[]', f));

    this.patientApi.createPqrd(fd).subscribe({
      next: () => {
        this.saving.set(false);
        this.cancelForm();
        this.load();
      },
      error: (err) => {
        this.saving.set(false);
        this.formError.set(err.error?.message || 'Error al crear la solicitud');
      },
    });
  }
}
