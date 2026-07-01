import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'app-affiliates',
  standalone: true,
  imports: [CommonModule, DatePipe, FormsModule, PageHeaderComponent],
  template: `
    <app-page-header title="Afiliados" subtitle="Registro de afiliados Nueva EPS — 12M+ beneficiarios">
      <button class="btn-primary" (click)="openCreate()">
        <i class="fi fi-rr-user-add"></i> Nuevo afiliado
      </button>
    </app-page-header>

    @if (showForm) {
      <div class="form-card">
        <h3>{{ editingId ? 'Editar afiliado' : 'Registrar afiliado' }}</h3>
        <div class="form-grid">
          <select [(ngModel)]="form.document_type" class="input">
            <option value="CC">CC — Cédula</option>
            <option value="TI">TI — Tarjeta identidad</option>
            <option value="CE">CE — Cédula extranjería</option>
            <option value="PA">PA — Pasaporte</option>
            <option value="RC">RC — Registro civil</option>
          </select>
          <input [(ngModel)]="form.document_number" placeholder="Número de documento" class="input" />
          <input [(ngModel)]="form.first_name" placeholder="Nombres" class="input" />
          <input [(ngModel)]="form.last_name" placeholder="Apellidos" class="input" />
          <input [(ngModel)]="form.birth_date" placeholder="Fecha de nacimiento" type="date" class="input" />
          <select [(ngModel)]="form.gender" class="input">
            <option value="">Género</option>
            <option value="M">Masculino</option>
            <option value="F">Femenino</option>
          </select>
          <input [(ngModel)]="form.phone" placeholder="Teléfono" class="input" />
          <input [(ngModel)]="form.email" placeholder="Correo electrónico" type="email" class="input" />
          <input [(ngModel)]="form.address" placeholder="Dirección" class="input" />
          <input [(ngModel)]="form.city" placeholder="Ciudad" class="input" />
          <input [(ngModel)]="form.department" placeholder="Departamento" class="input" />
          <select [(ngModel)]="form.eps_regime" class="input">
            <option value="contributivo">Contributivo</option>
            <option value="subsidiado">Subsidiado</option>
          </select>
          <select [(ngModel)]="form.category" class="input">
            <option value="">Categoría copago</option>
            <option value="A">A (1-2 SMLV)</option>
            <option value="B">B (2-5 SMLV)</option>
            <option value="C">C (>5 SMLV)</option>
          </select>
        </div>
        <div class="form-actions">
          <button class="btn-primary" (click)="save()" [disabled]="saving()">
            {{ editingId ? 'Actualizar' : 'Guardar' }}
          </button>
          <button class="btn-secondary" (click)="closeForm()">Cancelar</button>
        </div>
      </div>
    }

    @if (confirmingDelete) {
      <div class="confirm-overlay" (click)="confirmingDelete = null">
        <div class="confirm-dialog" (click)="$event.stopPropagation()">
          <h3>Eliminar afiliado</h3>
          <p>¿Eliminar a <strong>{{ confirmingDelete.first_name }} {{ confirmingDelete.last_name }}</strong> ({{ confirmingDelete.document_type }}: {{ confirmingDelete.document_number }})? Esta acción no se puede deshacer.</p>
          <div class="confirm-actions">
            <button class="btn-secondary" (click)="confirmingDelete = null">Cancelar</button>
            <button class="btn-danger" (click)="confirmDelete()">Eliminar</button>
          </div>
        </div>
      </div>
    }

    @if (selectedItem) {
      <div class="detail-panel">
        <h3>Detalle del afiliado <button class="btn-icon" (click)="selectedItem = null"><i class="fi fi-rr-cross-small"></i></button></h3>
        <div class="detail-grid">
          <div class="detail-item"><label>Documento</label><span>{{ selectedItem.document_type }} {{ selectedItem.document_number }}</span></div>
          <div class="detail-item"><label>Nombre</label><span>{{ selectedItem.first_name }} {{ selectedItem.last_name }}</span></div>
          <div class="detail-item"><label>Fecha nacimiento</label><span>{{ selectedItem.birth_date | date:'mediumDate' }}</span></div>
          <div class="detail-item"><label>Género</label><span>{{ selectedItem.gender === 'M' ? 'Masculino' : 'Femenino' }}</span></div>
          <div class="detail-item"><label>Teléfono</label><span>{{ selectedItem.phone }}</span></div>
          <div class="detail-item"><label>Correo</label><span>{{ selectedItem.email }}</span></div>
          <div class="detail-item"><label>Dirección</label><span>{{ selectedItem.address }}</span></div>
          <div class="detail-item"><label>Ciudad</label><span>{{ selectedItem.city }}, {{ selectedItem.department }}</span></div>
          <div class="detail-item"><label>Régimen</label><span>{{ selectedItem.eps_regime }}</span></div>
          <div class="detail-item"><label>Categoría</label><span>{{ selectedItem.category }}</span></div>
          <div class="detail-item"><label>Regional</label><span>{{ selectedItem.regional?.name || '-' }}</span></div>
          <div class="detail-item"><label>Estado</label><span>{{ selectedItem.is_active ? 'Activo' : 'Inactivo' }}</span></div>
        </div>
      </div>
    }

    @if (loading()) {
      <p class="loading-text">Cargando afiliados...</p>
    } @else {
      <div class="table-card">
        <table>
          <thead>
            <tr>
              <th>Doc. Tipo</th>
              <th>Documento</th>
              <th>Nombre</th>
              <th>Ciudad</th>
              <th>Régimen</th>
              <th>Categoría</th>
              <th>Teléfono</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (a of items(); track a.id) {
              <tr>
                <td>{{ a.document_type }}</td>
                <td>{{ a.document_number }}</td>
                <td>{{ a.first_name }} {{ a.last_name }}</td>
                <td>{{ a.city }}</td>
                <td><span class="badge" [class.badge-contributivo]="a.eps_regime === 'contributivo'" [class.badge-subsidiado]="a.eps_regime === 'subsidiado'">{{ a.eps_regime }}</span></td>
                <td>{{ a.category }}</td>
                <td>{{ a.phone }}</td>
                <td><span class="status" [class.active]="a.is_active">{{ a.is_active ? 'Activo' : 'Inactivo' }}</span></td>
                <td>
                  <div class="actions-cell">
                    <button class="btn-icon" title="Ver detalle" (click)="selectedItem = a"><i class="fi fi-rr-eye"></i></button>
                    <button class="btn-icon" title="Editar" (click)="openEdit(a)"><i class="fi fi-rr-pencil"></i></button>
                    <button class="btn-icon danger" title="Eliminar" (click)="confirmingDelete = a"><i class="fi fi-rr-trash"></i></button>
                  </div>
                </td>
              </tr>
            } @empty {
              <tr><td colspan="9" class="empty-row">Sin afiliados registrados</td></tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
  styles: [`
    @import '../shared-page.scss';
    .badge-contributivo { background: #E3F2FD; color: #1565C0; }
    .badge-subsidiado { background: #FFF3E0; color: #E65100; }
  `],
})
export class AffiliatesComponent implements OnInit {
  items = signal<any[]>([]);
  loading = signal(true);
  saving = signal(false);
  showForm = false;
  editingId: number | null = null;
  confirmingDelete: any = null;
  selectedItem: any = null;
  form: any = {};

  constructor(private api: ApiService) {}
  ngOnInit(): void { this.load(); }

  load(): void {
    this.api.getAffiliates().subscribe({
      next: (r) => { this.items.set(r.data || r); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  openCreate(): void {
    this.editingId = null;
    this.form = { document_type: 'CC', eps_regime: 'contributivo' };
    this.showForm = true;
  }

  openEdit(a: any): void {
    this.editingId = a.id;
    this.form = {
      document_type: a.document_type, document_number: a.document_number,
      first_name: a.first_name, last_name: a.last_name,
      birth_date: a.birth_date, gender: a.gender,
      phone: a.phone, email: a.email, address: a.address,
      city: a.city, department: a.department,
      eps_regime: a.eps_regime, category: a.category,
    };
    this.showForm = true;
  }

  closeForm(): void { this.showForm = false; this.editingId = null; }

  save(): void {
    this.saving.set(true);
    const obs = this.editingId
      ? this.api.updateAffiliate(this.editingId, this.form)
      : this.api.createAffiliate(this.form);
    obs.subscribe({
      next: () => { this.closeForm(); this.saving.set(false); this.load(); },
      error: () => this.saving.set(false),
    });
  }

  confirmDelete(): void {
    const id = this.confirmingDelete.id;
    this.confirmingDelete = null;
    this.api.deleteAffiliate(id).subscribe({ next: () => this.load() });
  }
}
