import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'app-cases',
  standalone: true,
  imports: [CommonModule, DatePipe, FormsModule, PageHeaderComponent],
  template: `
    <app-page-header title="Gestión de Casos" subtitle="Seguimiento de casos de atención a afiliados">
      <button class="btn-primary" (click)="openCreate()">
        <i class="fi fi-rr-folder-open"></i> Nuevo caso
      </button>
    </app-page-header>

    @if (showForm) {
      <div class="form-card">
        <h3>{{ editingId ? 'Editar caso' : 'Abrir caso' }}</h3>
        <div class="form-grid">
          <input [(ngModel)]="form.affiliate_document" placeholder="Documento afiliado" class="input" />
          <input [(ngModel)]="form.affiliate_name" placeholder="Nombre afiliado" class="input" />
          <select [(ngModel)]="form.category" class="input">
            <option value="">Categoría</option>
            <option value="acceso">Acceso a servicios</option>
            <option value="oportunidad">Oportunidad</option>
            <option value="calidad">Calidad</option>
            <option value="financiero">Financiero</option>
            <option value="otro">Otro</option>
          </select>
          <select [(ngModel)]="form.priority" class="input">
            <option value="">Prioridad</option>
            <option value="low">Baja</option>
            <option value="medium">Media</option>
            <option value="high">Alta</option>
            <option value="critical">Crítica</option>
          </select>
          @if (editingId) {
            <select [(ngModel)]="form.status" class="input">
              <option value="open">Abierto</option>
              <option value="in_progress">En progreso</option>
              <option value="escalated">Escalado</option>
              <option value="resolved">Resuelto</option>
              <option value="closed">Cerrado</option>
            </select>
          }
          <textarea [(ngModel)]="form.description" placeholder="Descripción del caso" class="input" rows="3" style="grid-column: 1 / -1;"></textarea>
        </div>
        <div class="form-actions">
          <button class="btn-primary" (click)="save()" [disabled]="saving()">
            {{ editingId ? 'Actualizar' : 'Abrir caso' }}
          </button>
          <button class="btn-secondary" (click)="closeForm()">Cancelar</button>
        </div>
      </div>
    }

    @if (confirmingDelete) {
      <div class="confirm-overlay" (click)="confirmingDelete = null">
        <div class="confirm-dialog" (click)="$event.stopPropagation()">
          <h3>Eliminar caso</h3>
          <p>¿Eliminar caso <strong>{{ confirmingDelete.case_number }}</strong>?</p>
          <div class="confirm-actions">
            <button class="btn-secondary" (click)="confirmingDelete = null">Cancelar</button>
            <button class="btn-danger" (click)="confirmDelete()">Eliminar</button>
          </div>
        </div>
      </div>
    }

    @if (selectedItem) {
      <div class="detail-panel">
        <h3>Detalle del caso {{ selectedItem.case_number }} <button class="btn-icon" (click)="selectedItem = null"><i class="fi fi-rr-cross-small"></i></button></h3>
        <div class="detail-grid">
          <div class="detail-item"><label>Caso #</label><span>{{ selectedItem.case_number }}</span></div>
          <div class="detail-item"><label>Afiliado</label><span>{{ selectedItem.affiliate_name }}</span></div>
          <div class="detail-item"><label>Documento</label><span>{{ selectedItem.affiliate_document }}</span></div>
          <div class="detail-item"><label>Categoría</label><span>{{ selectedItem.category }}</span></div>
          <div class="detail-item"><label>Prioridad</label><span class="priority" [attr.data-level]="selectedItem.priority">{{ selectedItem.priority }}</span></div>
          <div class="detail-item"><label>Gestor</label><span>{{ selectedItem.assigned_user?.name || 'Sin asignar' }}</span></div>
          <div class="detail-item"><label>Estado</label><span class="badge" [class]="'badge-' + selectedItem.status">{{ selectedItem.status }}</span></div>
          <div class="detail-item"><label>Creado</label><span>{{ selectedItem.created_at | date:'medium' }}</span></div>
          <div class="detail-item" style="grid-column: 1 / -1;"><label>Descripción</label><span>{{ selectedItem.description }}</span></div>
        </div>

        <!-- Seguimientos -->
        <div style="margin-top: 1rem; border-top: 1px solid #eee; padding-top: 1rem;">
          <h4 style="font-size: 0.9rem; margin: 0 0 0.75rem; color: #333;">Seguimientos</h4>
          @if (selectedItem.follow_ups?.length) {
            @for (fu of selectedItem.follow_ups; track fu.id) {
              <div style="background: #fff; border: 1px solid #eee; border-radius: 6px; padding: 0.75rem; margin-bottom: 0.5rem;">
                <div style="font-size: 0.8rem; color: #999;">{{ fu.created_at | date:'short' }} — {{ fu.user?.name || 'Sistema' }}</div>
                <div style="font-size: 0.875rem; color: #333; margin-top: 0.25rem;">{{ fu.notes }}</div>
              </div>
            }
          } @else {
            <p style="font-size: 0.85rem; color: #999;">Sin seguimientos aún</p>
          }
          <div style="display: flex; gap: 0.5rem; margin-top: 0.5rem;">
            <input [(ngModel)]="followUpNote" placeholder="Agregar seguimiento..." class="input" style="flex: 1;" />
            <button class="btn-primary" (click)="addFollowUp()" [disabled]="!followUpNote">Agregar</button>
          </div>
        </div>
      </div>
    }

    @if (loading()) {
      <p class="loading-text">Cargando casos...</p>
    } @else {
      <div class="table-card">
        <table>
          <thead>
            <tr>
              <th>Caso</th>
              <th>Afiliado</th>
              <th>Categoría</th>
              <th>Prioridad</th>
              <th>Gestor</th>
              <th>Estado</th>
              <th>Fecha</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (c of items(); track c.id) {
              <tr>
                <td class="mono">{{ c.case_number }}</td>
                <td>{{ c.affiliate_name }}</td>
                <td>{{ c.category }}</td>
                <td><span class="priority" [attr.data-level]="c.priority">{{ c.priority }}</span></td>
                <td>{{ c.assigned_user?.name || 'Sin asignar' }}</td>
                <td><span class="badge" [class]="'badge-' + c.status">{{ c.status }}</span></td>
                <td>{{ c.created_at | date:'shortDate' }}</td>
                <td>
                  <div class="actions-cell">
                    <button class="btn-icon" title="Ver detalle" (click)="viewDetail(c)"><i class="fi fi-rr-eye"></i></button>
                    <button class="btn-icon" title="Editar" (click)="openEdit(c)"><i class="fi fi-rr-pencil"></i></button>
                    <button class="btn-icon danger" title="Eliminar" (click)="confirmingDelete = c"><i class="fi fi-rr-trash"></i></button>
                  </div>
                </td>
              </tr>
            } @empty {
              <tr><td colspan="8" class="empty-row">Sin casos registrados</td></tr>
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
export class CasesComponent implements OnInit {
  items = signal<any[]>([]);
  loading = signal(true);
  saving = signal(false);
  showForm = false;
  editingId: number | null = null;
  confirmingDelete: any = null;
  selectedItem: any = null;
  followUpNote = '';
  form: any = { category: '', priority: '' };

  constructor(private api: ApiService) {}
  ngOnInit(): void { this.load(); }

  load(): void {
    this.api.getCases().subscribe({
      next: (r) => { this.items.set(r.data || r); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  openCreate(): void { this.editingId = null; this.form = { category: '', priority: '' }; this.showForm = true; }
  openEdit(c: any): void {
    this.editingId = c.id;
    this.form = { affiliate_document: c.affiliate_document, affiliate_name: c.affiliate_name, category: c.category, priority: c.priority, description: c.description, status: c.status };
    this.showForm = true;
  }
  closeForm(): void { this.showForm = false; this.editingId = null; }

  save(): void {
    this.saving.set(true);
    const obs = this.editingId
      ? this.api.updateCase(this.editingId, this.form)
      : this.api.createCase(this.form);
    obs.subscribe({
      next: () => { this.closeForm(); this.saving.set(false); this.load(); },
      error: () => this.saving.set(false),
    });
  }

  confirmDelete(): void {
    const id = this.confirmingDelete.id;
    this.confirmingDelete = null;
    this.api.deleteCase(id).subscribe({ next: () => this.load() });
  }

  viewDetail(c: any): void {
    this.api.getCase(c.id).subscribe({
      next: (r) => this.selectedItem = r.data || r,
      error: () => this.selectedItem = c,
    });
  }

  addFollowUp(): void {
    if (!this.followUpNote || !this.selectedItem) return;
    this.api.addCaseFollowUp(this.selectedItem.id, { notes: this.followUpNote }).subscribe({
      next: () => { this.followUpNote = ''; this.viewDetail(this.selectedItem); },
    });
  }
}
