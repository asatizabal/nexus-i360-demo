import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'app-providers',
  standalone: true,
  imports: [CommonModule, DatePipe, FormsModule, PageHeaderComponent],
  template: `
    <app-page-header title="Prestadores (IPS)" subtitle="Red de prestadores de servicios de salud">
      <button class="btn-primary" (click)="openCreate()">
        <i class="fi fi-rr-building"></i> Nuevo prestador
      </button>
    </app-page-header>

    @if (showForm) {
      <div class="form-card">
        <h3>{{ editingId ? 'Editar prestador' : 'Registrar prestador' }}</h3>
        <div class="form-grid">
          <input [(ngModel)]="form.name" placeholder="Nombre de la IPS" class="input" />
          <input [(ngModel)]="form.nit" placeholder="NIT" class="input" />
          <input [(ngModel)]="form.type" placeholder="Tipo (hospital, clínica...)" class="input" />
          <input [(ngModel)]="form.city" placeholder="Ciudad" class="input" />
          <input [(ngModel)]="form.contact_email" placeholder="Correo de contacto" type="email" class="input" />
          <input [(ngModel)]="form.contact_phone" placeholder="Teléfono" class="input" />
          <input [(ngModel)]="form.bank_name" placeholder="Banco" class="input" />
          <input [(ngModel)]="form.bank_account_number" placeholder="Cuenta bancaria" class="input" />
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
          <h3>Eliminar prestador</h3>
          <p>¿Eliminar a <strong>{{ confirmingDelete.name }}</strong> (NIT: {{ confirmingDelete.nit }})? Esta acción no se puede deshacer.</p>
          <div class="confirm-actions">
            <button class="btn-secondary" (click)="confirmingDelete = null">Cancelar</button>
            <button class="btn-danger" (click)="confirmDelete()">Eliminar</button>
          </div>
        </div>
      </div>
    }

    @if (selectedItem) {
      <div class="detail-panel">
        <h3>Detalle del prestador <button class="btn-icon" (click)="selectedItem = null"><i class="fi fi-rr-cross-small"></i></button></h3>
        <div class="detail-grid">
          <div class="detail-item"><label>NIT</label><span>{{ selectedItem.nit }}</span></div>
          <div class="detail-item"><label>Nombre</label><span>{{ selectedItem.name }}</span></div>
          <div class="detail-item"><label>Tipo</label><span>{{ selectedItem.type }}</span></div>
          <div class="detail-item"><label>Ciudad</label><span>{{ selectedItem.city }}</span></div>
          <div class="detail-item"><label>Regional</label><span>{{ selectedItem.regional?.name || '-' }}</span></div>
          <div class="detail-item"><label>Correo</label><span>{{ selectedItem.contact_email }}</span></div>
          <div class="detail-item"><label>Teléfono</label><span>{{ selectedItem.contact_phone }}</span></div>
          <div class="detail-item"><label>Banco</label><span>{{ selectedItem.bank_name }}</span></div>
          <div class="detail-item"><label>Cuenta</label><span>{{ selectedItem.bank_account_number }}</span></div>
          <div class="detail-item"><label>Estado</label><span>{{ selectedItem.is_active ? 'Activo' : 'Inactivo' }}</span></div>
        </div>
      </div>
    }

    @if (loading()) {
      <p class="loading-text">Cargando prestadores...</p>
    } @else {
      <div class="table-card">
        <table>
          <thead>
            <tr>
              <th>NIT</th>
              <th>Nombre</th>
              <th>Tipo</th>
              <th>Ciudad</th>
              <th>Regional</th>
              <th>Contacto</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (p of items(); track p.id) {
              <tr>
                <td>{{ p.nit }}</td>
                <td>{{ p.name }}</td>
                <td>{{ p.type }}</td>
                <td>{{ p.city }}</td>
                <td>{{ p.regional?.name || '-' }}</td>
                <td>{{ p.contact_email }}</td>
                <td><span class="status" [class.active]="p.is_active">{{ p.is_active ? 'Activo' : 'Inactivo' }}</span></td>
                <td>
                  <div class="actions-cell">
                    <button class="btn-icon" title="Ver detalle" (click)="selectedItem = p"><i class="fi fi-rr-eye"></i></button>
                    <button class="btn-icon" title="Editar" (click)="openEdit(p)"><i class="fi fi-rr-pencil"></i></button>
                    <button class="btn-icon danger" title="Eliminar" (click)="confirmingDelete = p"><i class="fi fi-rr-trash"></i></button>
                  </div>
                </td>
              </tr>
            } @empty {
              <tr><td colspan="8" class="empty-row">Sin prestadores registrados</td></tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
  styleUrl: '../shared-page.scss',
})
export class ProvidersComponent implements OnInit {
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
    this.api.getProviders().subscribe({
      next: (r) => { this.items.set(r.data || r); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  openCreate(): void {
    this.editingId = null;
    this.form = {};
    this.showForm = true;
  }

  openEdit(p: any): void {
    this.editingId = p.id;
    this.form = { name: p.name, nit: p.nit, type: p.type, city: p.city, contact_email: p.contact_email, contact_phone: p.contact_phone, bank_name: p.bank_name, bank_account_number: p.bank_account_number };
    this.showForm = true;
  }

  closeForm(): void { this.showForm = false; this.editingId = null; }

  save(): void {
    this.saving.set(true);
    const obs = this.editingId
      ? this.api.updateProvider(this.editingId, this.form)
      : this.api.createProvider(this.form);
    obs.subscribe({
      next: () => { this.closeForm(); this.saving.set(false); this.load(); },
      error: () => this.saving.set(false),
    });
  }

  confirmDelete(): void {
    const id = this.confirmingDelete.id;
    this.confirmingDelete = null;
    this.api.deleteProvider(id).subscribe({ next: () => this.load() });
  }
}
