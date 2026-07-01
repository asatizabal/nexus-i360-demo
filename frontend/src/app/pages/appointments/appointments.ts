import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'app-appointments',
  standalone: true,
  imports: [CommonModule, DatePipe, FormsModule, PageHeaderComponent],
  template: `
    <app-page-header title="Citas" subtitle="Programación y seguimiento de citas médicas">
      <button class="btn-primary" (click)="openCreate()">
        <i class="fi fi-rr-calendar"></i> Nueva cita
      </button>
    </app-page-header>

    @if (showForm) {
      <div class="form-card">
        <h3>{{ editingId ? 'Editar cita' : 'Programar cita' }}</h3>
        <div class="form-grid">
          <input [(ngModel)]="form.affiliate_document" placeholder="Documento afiliado" class="input" />
          <input [(ngModel)]="form.affiliate_name" placeholder="Nombre afiliado" class="input" />
          <input [(ngModel)]="form.specialty" placeholder="Especialidad" class="input" />
          <input [(ngModel)]="form.provider_id" placeholder="ID Prestador" type="number" class="input" />
          <input [(ngModel)]="form.scheduled_at" placeholder="Fecha y hora" type="datetime-local" class="input" />
          <input [(ngModel)]="form.notes" placeholder="Notas" class="input" />
          @if (editingId) {
            <select [(ngModel)]="form.status" class="input">
              <option value="scheduled">Programada</option>
              <option value="completed">Completada</option>
              <option value="cancelled">Cancelada</option>
              <option value="no_show">No asistió</option>
            </select>
          }
        </div>
        <div class="form-actions">
          <button class="btn-primary" (click)="save()" [disabled]="saving()">
            {{ editingId ? 'Actualizar' : 'Programar' }}
          </button>
          <button class="btn-secondary" (click)="closeForm()">Cancelar</button>
        </div>
      </div>
    }

    @if (confirmingDelete) {
      <div class="confirm-overlay" (click)="confirmingDelete = null">
        <div class="confirm-dialog" (click)="$event.stopPropagation()">
          <h3>Eliminar cita</h3>
          <p>¿Eliminar la cita de <strong>{{ confirmingDelete.affiliate_name }}</strong> ({{ confirmingDelete.specialty }})?</p>
          <div class="confirm-actions">
            <button class="btn-secondary" (click)="confirmingDelete = null">Cancelar</button>
            <button class="btn-danger" (click)="confirmDelete()">Eliminar</button>
          </div>
        </div>
      </div>
    }

    @if (selectedItem) {
      <div class="detail-panel">
        <h3>Detalle de cita <button class="btn-icon" (click)="selectedItem = null"><i class="fi fi-rr-cross-small"></i></button></h3>
        <div class="detail-grid">
          <div class="detail-item"><label>Afiliado</label><span>{{ selectedItem.affiliate_name }}</span></div>
          <div class="detail-item"><label>Documento</label><span>{{ selectedItem.affiliate_document }}</span></div>
          <div class="detail-item"><label>Especialidad</label><span>{{ selectedItem.specialty }}</span></div>
          <div class="detail-item"><label>Prestador</label><span>{{ selectedItem.provider?.name || '-' }}</span></div>
          <div class="detail-item"><label>Fecha programada</label><span>{{ selectedItem.scheduled_at | date:'medium' }}</span></div>
          <div class="detail-item"><label>Estado</label><span class="badge" [class]="'badge-' + selectedItem.status">{{ selectedItem.status }}</span></div>
          <div class="detail-item"><label>Notas</label><span>{{ selectedItem.notes || '-' }}</span></div>
          <div class="detail-item"><label>Creado</label><span>{{ selectedItem.created_at | date:'medium' }}</span></div>
        </div>
      </div>
    }

    @if (loading()) {
      <p class="loading-text">Cargando citas...</p>
    } @else {
      <div class="table-card">
        <table>
          <thead>
            <tr>
              <th>Afiliado</th>
              <th>Especialidad</th>
              <th>Prestador</th>
              <th>Fecha programada</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (a of items(); track a.id) {
              <tr>
                <td>{{ a.affiliate_name }}</td>
                <td>{{ a.specialty }}</td>
                <td>{{ a.provider?.name || '-' }}</td>
                <td>{{ a.scheduled_at | date:'short' }}</td>
                <td><span class="badge" [class]="'badge-' + a.status">{{ a.status }}</span></td>
                <td>
                  <div class="actions-cell">
                    <button class="btn-icon" title="Ver detalle" (click)="selectedItem = a"><i class="fi fi-rr-eye"></i></button>
                    <button class="btn-icon" title="Editar" (click)="openEdit(a)"><i class="fi fi-rr-pencil"></i></button>
                    <button class="btn-icon danger" title="Eliminar" (click)="confirmingDelete = a"><i class="fi fi-rr-trash"></i></button>
                  </div>
                </td>
              </tr>
            } @empty {
              <tr><td colspan="6" class="empty-row">Sin citas programadas</td></tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
  styles: [`@import '../shared-page.scss';`],
})
export class AppointmentsComponent implements OnInit {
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
    this.api.getAppointments().subscribe({
      next: (r) => { this.items.set(r.data || r); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  openCreate(): void { this.editingId = null; this.form = {}; this.showForm = true; }
  openEdit(a: any): void {
    this.editingId = a.id;
    this.form = { affiliate_document: a.affiliate_document, affiliate_name: a.affiliate_name, specialty: a.specialty, provider_id: a.provider_id, scheduled_at: a.scheduled_at?.replace(' ', 'T')?.substring(0, 16), notes: a.notes, status: a.status };
    this.showForm = true;
  }
  closeForm(): void { this.showForm = false; this.editingId = null; }

  save(): void {
    this.saving.set(true);
    const obs = this.editingId
      ? this.api.updateAppointment(this.editingId, this.form)
      : this.api.createAppointment(this.form);
    obs.subscribe({
      next: () => { this.closeForm(); this.saving.set(false); this.load(); },
      error: () => this.saving.set(false),
    });
  }

  confirmDelete(): void {
    const id = this.confirmingDelete.id;
    this.confirmingDelete = null;
    this.api.deleteAppointment(id).subscribe({ next: () => this.load() });
  }
}
