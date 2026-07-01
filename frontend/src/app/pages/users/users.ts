import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { PageHeaderComponent, StatusBadgeComponent } from '../../shared/components';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, DatePipe, FormsModule, PageHeaderComponent],
  template: `
    <app-page-header title="Usuarios" subtitle="Gestión de usuarios del sistema">
      <button class="btn-primary" (click)="openCreate()">
        <i class="fi fi-rr-user-add"></i> Nuevo usuario
      </button>
    </app-page-header>

    @if (showForm) {
      <div class="form-card">
        <h3>{{ editingId ? 'Editar usuario' : 'Crear usuario' }}</h3>
        <div class="form-grid">
          <input [(ngModel)]="form.name" placeholder="Nombre completo" class="input" />
          <input [(ngModel)]="form.email" placeholder="Correo electrónico" type="email" class="input" />
          @if (!editingId) {
            <input [(ngModel)]="form.password" placeholder="Contraseña" type="password" class="input" />
          }
          <select [(ngModel)]="form.role" class="input">
            <option value="">Seleccionar rol</option>
            <option value="Interventor">Interventor</option>
            <option value="PMO">PMO</option>
            <option value="Director Regional">Director Regional</option>
            <option value="Gestor de Caso">Gestor de Caso</option>
            <option value="Auditor">Auditor</option>
            <option value="Analista">Analista</option>
            <option value="IPS">IPS</option>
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
          <h3>Eliminar usuario</h3>
          <p>¿Eliminar a <strong>{{ confirmingDelete.name }}</strong>? Esta acción no se puede deshacer.</p>
          <div class="confirm-actions">
            <button class="btn-secondary" (click)="confirmingDelete = null">Cancelar</button>
            <button class="btn-danger" (click)="confirmDelete()">Eliminar</button>
          </div>
        </div>
      </div>
    }

    @if (selectedItem) {
      <div class="detail-panel">
        <h3>Detalle del usuario <button class="btn-icon" (click)="selectedItem = null"><i class="fi fi-rr-cross-small"></i></button></h3>
        <div class="detail-grid">
          <div class="detail-item"><label>ID</label><span>{{ selectedItem.id }}</span></div>
          <div class="detail-item"><label>Nombre</label><span>{{ selectedItem.name }}</span></div>
          <div class="detail-item"><label>Correo</label><span>{{ selectedItem.email }}</span></div>
          <div class="detail-item"><label>Rol</label><span>{{ selectedItem.roles?.[0]?.name || '-' }}</span></div>
          <div class="detail-item"><label>Regional</label><span>{{ selectedItem.regional?.name || '-' }}</span></div>
          <div class="detail-item"><label>Estado</label><span>{{ selectedItem.is_active ? 'Activo' : 'Inactivo' }}</span></div>
          <div class="detail-item"><label>Creado</label><span>{{ selectedItem.created_at | date:'medium' }}</span></div>
        </div>
      </div>
    }

    @if (loading()) {
      <p class="loading-text">Cargando usuarios...</p>
    } @else {
      <div class="table-card">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Correo</th>
              <th>Rol</th>
              <th>Regional</th>
              <th>Estado</th>
              <th>Creado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (u of items(); track u.id) {
              <tr>
                <td>{{ u.id }}</td>
                <td>{{ u.name }}</td>
                <td>{{ u.email }}</td>
                <td><span class="role-tag">{{ u.roles?.[0]?.name || '-' }}</span></td>
                <td>{{ u.regional?.name || '-' }}</td>
                <td><span class="status" [class.active]="u.is_active">{{ u.is_active ? 'Activo' : 'Inactivo' }}</span></td>
                <td>{{ u.created_at | date:'shortDate' }}</td>
                <td>
                  <div class="actions-cell">
                    <button class="btn-icon" title="Ver detalle" (click)="selectedItem = u"><i class="fi fi-rr-eye"></i></button>
                    <button class="btn-icon" title="Editar" (click)="openEdit(u)"><i class="fi fi-rr-pencil"></i></button>
                    <button class="btn-icon danger" title="Eliminar" (click)="confirmingDelete = u"><i class="fi fi-rr-trash"></i></button>
                  </div>
                </td>
              </tr>
            } @empty {
              <tr><td colspan="8" class="empty-row">Sin usuarios registrados</td></tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
  styleUrl: '../shared-page.scss',
})
export class UsersComponent implements OnInit {
  items = signal<any[]>([]);
  loading = signal(true);
  saving = signal(false);
  showForm = false;
  editingId: number | null = null;
  confirmingDelete: any = null;
  selectedItem: any = null;
  form: any = { name: '', email: '', password: '', role: '' };

  constructor(private api: ApiService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.api.getUsers().subscribe({
      next: (r) => { this.items.set(r.data || r); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  openCreate(): void {
    this.editingId = null;
    this.form = { name: '', email: '', password: '', role: '' };
    this.showForm = true;
  }

  openEdit(u: any): void {
    this.editingId = u.id;
    this.form = { name: u.name, email: u.email, role: u.roles?.[0]?.name || '' };
    this.showForm = true;
  }

  closeForm(): void {
    this.showForm = false;
    this.editingId = null;
  }

  save(): void {
    this.saving.set(true);
    const obs = this.editingId
      ? this.api.updateUser(this.editingId, this.form)
      : this.api.createUser(this.form);
    obs.subscribe({
      next: () => { this.closeForm(); this.saving.set(false); this.load(); },
      error: () => this.saving.set(false),
    });
  }

  confirmDelete(): void {
    const id = this.confirmingDelete.id;
    this.confirmingDelete = null;
    this.api.deleteUser(id).subscribe({ next: () => this.load() });
  }
}
