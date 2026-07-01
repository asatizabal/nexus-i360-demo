import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'app-dispensations',
  standalone: true,
  imports: [CommonModule, DatePipe, FormsModule, PageHeaderComponent],
  template: `
    <app-page-header title="Dispensaciones" subtitle="Control de entrega de medicamentos">
      <button class="btn-primary" (click)="openCreate()">
        <i class="fi fi-rr-capsules"></i> Nueva dispensación
      </button>
    </app-page-header>

    @if (showForm) {
      <div class="form-card">
        <h3>{{ editingId ? 'Editar dispensación' : 'Registrar dispensación' }}</h3>
        <div class="form-grid">
          <input [(ngModel)]="form.authorization_id" placeholder="ID Autorización" type="number" class="input" />
          <input [(ngModel)]="form.medication_name" placeholder="Medicamento" class="input" />
          <input [(ngModel)]="form.quantity" placeholder="Cantidad" type="number" class="input" />
          <input [(ngModel)]="form.pharmacy_name" placeholder="Farmacia" class="input" />
          @if (editingId) {
            <select [(ngModel)]="form.status" class="input">
              <option value="pending">Pendiente</option>
              <option value="dispensed">Dispensado</option>
              <option value="cancelled">Cancelado</option>
            </select>
          }
        </div>
        <div class="form-actions">
          <button class="btn-primary" (click)="save()" [disabled]="saving()">
            {{ editingId ? 'Actualizar' : 'Registrar' }}
          </button>
          <button class="btn-secondary" (click)="closeForm()">Cancelar</button>
        </div>
      </div>
    }

    @if (confirmingDelete) {
      <div class="confirm-overlay" (click)="confirmingDelete = null">
        <div class="confirm-dialog" (click)="$event.stopPropagation()">
          <h3>Eliminar dispensación</h3>
          <p>¿Eliminar dispensación #{{ confirmingDelete.id }} ({{ confirmingDelete.medication_name }})?</p>
          <div class="confirm-actions">
            <button class="btn-secondary" (click)="confirmingDelete = null">Cancelar</button>
            <button class="btn-danger" (click)="confirmDelete()">Eliminar</button>
          </div>
        </div>
      </div>
    }

    @if (selectedItem) {
      <div class="detail-panel">
        <h3>Detalle de dispensación <button class="btn-icon" (click)="selectedItem = null"><i class="fi fi-rr-cross-small"></i></button></h3>
        <div class="detail-grid">
          <div class="detail-item"><label>ID</label><span>{{ selectedItem.id }}</span></div>
          <div class="detail-item"><label>Medicamento</label><span>{{ selectedItem.medication_name }}</span></div>
          <div class="detail-item"><label>Cantidad</label><span>{{ selectedItem.quantity }}</span></div>
          <div class="detail-item"><label>Farmacia</label><span>{{ selectedItem.pharmacy_name }}</span></div>
          <div class="detail-item"><label>Autorización</label><span>{{ selectedItem.authorization?.authorization_code || 'AUTH-' + selectedItem.authorization_id }}</span></div>
          <div class="detail-item"><label>Estado</label><span class="badge" [class]="'badge-' + selectedItem.status">{{ selectedItem.status }}</span></div>
          <div class="detail-item"><label>Fecha</label><span>{{ selectedItem.created_at | date:'medium' }}</span></div>
        </div>
      </div>
    }

    @if (loading()) {
      <p class="loading-text">Cargando dispensaciones...</p>
    } @else {
      <div class="table-card">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Medicamento</th>
              <th>Cantidad</th>
              <th>Farmacia</th>
              <th>Autorización</th>
              <th>Estado</th>
              <th>Fecha</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (d of items(); track d.id) {
              <tr>
                <td>{{ d.id }}</td>
                <td>{{ d.medication_name }}</td>
                <td>{{ d.quantity }}</td>
                <td>{{ d.pharmacy_name }}</td>
                <td class="mono">{{ d.authorization?.authorization_code || 'AUTH-' + d.authorization_id }}</td>
                <td><span class="badge" [class]="'badge-' + d.status">{{ d.status }}</span></td>
                <td>{{ d.created_at | date:'short' }}</td>
                <td>
                  <div class="actions-cell">
                    <button class="btn-icon" title="Ver detalle" (click)="selectedItem = d"><i class="fi fi-rr-eye"></i></button>
                    <button class="btn-icon" title="Editar" (click)="openEdit(d)"><i class="fi fi-rr-pencil"></i></button>
                    <button class="btn-icon danger" title="Eliminar" (click)="confirmingDelete = d"><i class="fi fi-rr-trash"></i></button>
                  </div>
                </td>
              </tr>
            } @empty {
              <tr><td colspan="8" class="empty-row">Sin dispensaciones</td></tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
  styles: [`
    @import '../shared-page.scss';
    .mono { font-family: monospace; font-size: 0.8rem; }
  `],
})
export class DispensationsComponent implements OnInit {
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
    this.api.getDispensations().subscribe({
      next: (r) => { this.items.set(r.data || r); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  openCreate(): void { this.editingId = null; this.form = {}; this.showForm = true; }
  openEdit(d: any): void {
    this.editingId = d.id;
    this.form = { authorization_id: d.authorization_id, medication_name: d.medication_name, quantity: d.quantity, pharmacy_name: d.pharmacy_name, status: d.status };
    this.showForm = true;
  }
  closeForm(): void { this.showForm = false; this.editingId = null; }

  save(): void {
    this.saving.set(true);
    const obs = this.editingId
      ? this.api.updateDispensation(this.editingId, this.form)
      : this.api.createDispensation(this.form);
    obs.subscribe({
      next: () => { this.closeForm(); this.saving.set(false); this.load(); },
      error: () => this.saving.set(false),
    });
  }

  confirmDelete(): void {
    const id = this.confirmingDelete.id;
    this.confirmingDelete = null;
    this.api.deleteDispensation(id).subscribe({ next: () => this.load() });
  }
}
