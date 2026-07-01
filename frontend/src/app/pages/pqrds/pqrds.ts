import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'app-pqrds',
  standalone: true,
  imports: [CommonModule, DatePipe, FormsModule, PageHeaderComponent],
  template: `
    <app-page-header title="PQRD" subtitle="Peticiones, Quejas, Reclamos y Derechos de petición">
      <button class="btn-primary" (click)="openCreate()">
        <i class="fi fi-rr-envelope"></i> Nuevo PQRD
      </button>
    </app-page-header>

    @if (showForm) {
      <div class="form-card">
        <h3>{{ editingId ? 'Editar PQRD' : 'Radicar PQRD' }}</h3>
        <div class="form-grid">
          <select [(ngModel)]="form.type" class="input">
            <option value="">Tipo</option>
            <option value="peticion">Petición</option>
            <option value="queja">Queja</option>
            <option value="reclamo">Reclamo</option>
            <option value="derecho_peticion">Derecho de petición</option>
          </select>
          <select [(ngModel)]="form.priority" class="input">
            <option value="">Prioridad</option>
            <option value="low">Baja</option>
            <option value="medium">Media</option>
            <option value="high">Alta</option>
            <option value="critical">Crítica</option>
          </select>
          <input [(ngModel)]="form.affiliate_document" placeholder="Documento afiliado" class="input" />
          <input [(ngModel)]="form.affiliate_name" placeholder="Nombre afiliado" class="input" />
          <input [(ngModel)]="form.subject" placeholder="Asunto" class="input" style="grid-column: 1 / -1;" />
          <textarea [(ngModel)]="form.description" placeholder="Descripción detallada" class="input" rows="3" style="grid-column: 1 / -1;"></textarea>
          @if (editingId) {
            <select [(ngModel)]="form.status" class="input">
              <option value="open">Abierto</option>
              <option value="in_progress">En progreso</option>
              <option value="resolved">Resuelto</option>
              <option value="closed">Cerrado</option>
            </select>
          }
        </div>
        <div class="form-actions">
          <button class="btn-primary" (click)="save()" [disabled]="saving()">
            {{ editingId ? 'Actualizar' : 'Radicar' }}
          </button>
          <button class="btn-secondary" (click)="closeForm()">Cancelar</button>
        </div>
      </div>
    }

    @if (confirmingDelete) {
      <div class="confirm-overlay" (click)="confirmingDelete = null">
        <div class="confirm-dialog" (click)="$event.stopPropagation()">
          <h3>Eliminar PQRD</h3>
          <p>¿Eliminar PQRD <strong>{{ confirmingDelete.filing_number }}</strong>?</p>
          <div class="confirm-actions">
            <button class="btn-secondary" (click)="confirmingDelete = null">Cancelar</button>
            <button class="btn-danger" (click)="confirmDelete()">Eliminar</button>
          </div>
        </div>
      </div>
    }

    @if (selectedItem) {
      <div class="detail-panel">
        <h3>Detalle PQRD <button class="btn-icon" (click)="selectedItem = null"><i class="fi fi-rr-cross-small"></i></button></h3>
        <div class="detail-grid">
          <div class="detail-item"><label>Radicado</label><span>{{ selectedItem.filing_number }}</span></div>
          <div class="detail-item"><label>Tipo</label><span>{{ selectedItem.type }}</span></div>
          <div class="detail-item"><label>Prioridad</label><span class="priority" [attr.data-level]="selectedItem.priority">{{ selectedItem.priority }}</span></div>
          <div class="detail-item"><label>Afiliado</label><span>{{ selectedItem.affiliate_name }}</span></div>
          <div class="detail-item"><label>Documento</label><span>{{ selectedItem.affiliate_document }}</span></div>
          <div class="detail-item"><label>Estado</label><span class="badge" [class]="'badge-' + selectedItem.status">{{ selectedItem.status }}</span></div>
          <div class="detail-item" style="grid-column: 1 / -1;"><label>Asunto</label><span>{{ selectedItem.subject }}</span></div>
          <div class="detail-item" style="grid-column: 1 / -1;"><label>Descripción</label><span>{{ selectedItem.description }}</span></div>
          <div class="detail-item"><label>Fecha</label><span>{{ selectedItem.created_at | date:'medium' }}</span></div>
        </div>
      </div>
    }

    @if (loading()) {
      <p class="loading-text">Cargando PQRDs...</p>
    } @else {
      <div class="table-card">
        <table>
          <thead>
            <tr>
              <th>Radicado</th>
              <th>Tipo</th>
              <th>Asunto</th>
              <th>Afiliado</th>
              <th>Prioridad</th>
              <th>Estado</th>
              <th>Fecha</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (p of items(); track p.id) {
              <tr>
                <td class="mono">{{ p.filing_number }}</td>
                <td>{{ p.type }}</td>
                <td>{{ p.subject }}</td>
                <td>{{ p.affiliate_name }}</td>
                <td><span class="priority" [attr.data-level]="p.priority">{{ p.priority }}</span></td>
                <td><span class="badge" [class]="'badge-' + p.status">{{ p.status }}</span></td>
                <td>{{ p.created_at | date:'shortDate' }}</td>
                <td>
                  <div class="actions-cell">
                    <button class="btn-icon" title="Ver detalle" (click)="selectedItem = p"><i class="fi fi-rr-eye"></i></button>
                    <button class="btn-icon" title="Editar" (click)="openEdit(p)"><i class="fi fi-rr-pencil"></i></button>
                    <button class="btn-icon danger" title="Eliminar" (click)="confirmingDelete = p"><i class="fi fi-rr-trash"></i></button>
                  </div>
                </td>
              </tr>
            } @empty {
              <tr><td colspan="8" class="empty-row">Sin PQRDs registradas</td></tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
  styles: [`
    @import '../shared-page.scss';
    .mono { font-family: monospace; font-size: 0.8rem; }
    textarea.input { resize: vertical; min-height: 60px; }
    .priority {
      font-size: 0.75rem; font-weight: 600; padding: 0.15rem 0.5rem; border-radius: 10px;
      &[data-level="critical"] { background: #ffe6e6; color: #cc0000; }
      &[data-level="high"] { background: #fff0e6; color: #cc5500; }
      &[data-level="medium"] { background: #fff8e6; color: #b38600; }
      &[data-level="low"] { background: #e6f9ed; color: #1a8a4a; }
    }
  `],
})
export class PqrdsComponent implements OnInit {
  items = signal<any[]>([]);
  loading = signal(true);
  saving = signal(false);
  showForm = false;
  editingId: number | null = null;
  confirmingDelete: any = null;
  selectedItem: any = null;
  form: any = { type: '', priority: '' };

  constructor(private api: ApiService) {}
  ngOnInit(): void { this.load(); }

  load(): void {
    this.api.getPqrds().subscribe({
      next: (r) => { this.items.set(r.data || r); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  openCreate(): void { this.editingId = null; this.form = { type: '', priority: '' }; this.showForm = true; }
  openEdit(p: any): void {
    this.editingId = p.id;
    this.form = { type: p.type, priority: p.priority, affiliate_document: p.affiliate_document, affiliate_name: p.affiliate_name, subject: p.subject, description: p.description, status: p.status };
    this.showForm = true;
  }
  closeForm(): void { this.showForm = false; this.editingId = null; }

  save(): void {
    this.saving.set(true);
    const obs = this.editingId
      ? this.api.updatePqrd(this.editingId, this.form)
      : this.api.createPqrd(this.form);
    obs.subscribe({
      next: () => { this.closeForm(); this.saving.set(false); this.load(); },
      error: () => this.saving.set(false),
    });
  }

  confirmDelete(): void {
    const id = this.confirmingDelete.id;
    this.confirmingDelete = null;
    this.api.deletePqrd(id).subscribe({ next: () => this.load() });
  }
}
