import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'app-payouts',
  standalone: true,
  imports: [CommonModule, DatePipe, DecimalPipe, FormsModule, PageHeaderComponent],
  template: `
    <app-page-header title="Payouts" subtitle="Pay-out Bre-B: dispersión a prestadores IPS">
      <button class="btn-primary" (click)="showForm = !showForm">
        <i class="fi fi-rr-bank"></i> Nuevo payout
      </button>
    </app-page-header>

    @if (showForm) {
      <div class="form-card">
        <h3>Crear dispersión Pay-out</h3>
        <div class="form-grid">
          <input [(ngModel)]="form.provider_id" placeholder="ID Prestador" type="number" class="input" />
          <input [(ngModel)]="form.amount" placeholder="Monto (COP)" type="number" class="input" />
          <input [(ngModel)]="form.concept" placeholder="Concepto" class="input" />
        </div>
        <div class="form-actions">
          <button class="btn-primary" (click)="create()" [disabled]="saving()">Dispersar</button>
          <button class="btn-secondary" (click)="showForm = false">Cancelar</button>
        </div>
      </div>
    }

    @if (selectedItem) {
      <div class="detail-panel">
        <h3>Detalle de payout <button class="btn-icon" (click)="selectedItem = null"><i class="fi fi-rr-cross-small"></i></button></h3>
        <div class="detail-grid">
          <div class="detail-item"><label>Referencia</label><span>{{ selectedItem.reference }}</span></div>
          <div class="detail-item"><label>Prestador</label><span>{{ selectedItem.provider?.name || 'ID:' + selectedItem.provider_id }}</span></div>
          <div class="detail-item"><label>NIT</label><span>{{ selectedItem.provider?.nit || '-' }}</span></div>
          <div class="detail-item"><label>Monto</label><span>$ {{ selectedItem.amount | number:'1.0-0' }}</span></div>
          <div class="detail-item"><label>Concepto</label><span>{{ selectedItem.concept || '-' }}</span></div>
          <div class="detail-item"><label>Estado</label><span class="badge" [class]="'badge-' + selectedItem.status">{{ selectedItem.status }}</span></div>
          <div class="detail-item"><label>Banco destino</label><span>{{ selectedItem.provider?.bank_name || '-' }}</span></div>
          <div class="detail-item"><label>Cuenta destino</label><span>{{ selectedItem.provider?.bank_account_number || '-' }}</span></div>
          <div class="detail-item"><label>Fecha</label><span>{{ selectedItem.created_at | date:'medium' }}</span></div>
        </div>
      </div>
    }

    @if (loading()) {
      <p class="loading-text">Cargando payouts...</p>
    } @else {
      <div class="table-card">
        <table>
          <thead>
            <tr>
              <th>Referencia</th>
              <th>Prestador</th>
              <th>Monto</th>
              <th>Estado</th>
              <th>Fecha</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (po of items(); track po.id) {
              <tr>
                <td class="mono">{{ po.reference }}</td>
                <td>{{ po.provider?.name || 'ID:' + po.provider_id }}</td>
                <td class="num">$ {{ po.amount | number:'1.0-0' }}</td>
                <td><span class="badge" [class]="'badge-' + po.status">{{ po.status }}</span></td>
                <td>{{ po.created_at | date:'short' }}</td>
                <td>
                  <div class="actions-cell">
                    <button class="btn-icon" title="Ver detalle" (click)="selectedItem = po"><i class="fi fi-rr-eye"></i></button>
                  </div>
                </td>
              </tr>
            } @empty {
              <tr><td colspan="6" class="empty-row">Sin payouts registrados</td></tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
  styles: [`
    @import '../shared-page.scss';
    .mono { font-family: monospace; font-size: 0.8rem; }
    .num { font-weight: 600; white-space: nowrap; }
  `],
})
export class PayoutsComponent implements OnInit {
  items = signal<any[]>([]);
  loading = signal(true);
  saving = signal(false);
  showForm = false;
  selectedItem: any = null;
  form: any = { provider_id: null, amount: null, concept: '' };

  constructor(private api: ApiService) {}
  ngOnInit(): void { this.load(); }

  load(): void {
    this.api.getPayouts().subscribe({
      next: (r) => { this.items.set(r.data || r); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  create(): void {
    this.saving.set(true);
    this.api.createPayout(this.form).subscribe({
      next: () => { this.showForm = false; this.form = { provider_id: null, amount: null, concept: '' }; this.saving.set(false); this.load(); },
      error: () => this.saving.set(false),
    });
  }
}
