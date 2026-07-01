import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, DecimalPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'app-ps-cartera',
  standalone: true,
  imports: [CommonModule, DecimalPipe, DatePipe, FormsModule, PageHeaderComponent],
  template: `
    <app-page-header title="Mi Cartera" subtitle="Facturas y cuentas por cobrar">
      <select [(ngModel)]="statusFilter" (ngModelChange)="load()" class="input filter-select">
        <option value="">Todos los estados</option>
        <option value="pending">Pendiente</option>
        <option value="approved">Aprobada</option>
        <option value="paid">Pagada</option>
        <option value="rejected">Rechazada</option>
      </select>
    </app-page-header>

    @if (selectedItem) {
      <div class="detail-panel">
        <h3>Detalle de factura <button class="btn-icon" (click)="selectedItem = null"><i class="fi fi-rr-cross-small"></i></button></h3>
        <div class="detail-grid">
          <div class="detail-item"><label>N° Factura</label><span>{{ selectedItem.invoice_number }}</span></div>
          <div class="detail-item"><label>Concepto</label><span>{{ selectedItem.concept }}</span></div>
          <div class="detail-item"><label>Período</label><span>{{ selectedItem.service_period_start | date:'mediumDate' }} — {{ selectedItem.service_period_end | date:'mediumDate' }}</span></div>
          <div class="detail-item"><label>Monto</label><span class="amount">$ {{ selectedItem.amount | number:'1.0-0' }} COP</span></div>
          <div class="detail-item"><label>Servicios</label><span>{{ selectedItem.services_count }}</span></div>
          <div class="detail-item"><label>Estado</label><span class="badge" [class]="'badge-' + selectedItem.status">{{ selectedItem.status }}</span></div>
          <div class="detail-item"><label>Vence</label><span>{{ selectedItem.due_date | date:'mediumDate' }}</span></div>
          <div class="detail-item"><label>Pagado</label><span>{{ selectedItem.paid_at ? (selectedItem.paid_at | date:'medium') : 'Pendiente' }}</span></div>
          <div class="detail-item"><label>Notas</label><span>{{ selectedItem.notes || '-' }}</span></div>
        </div>
      </div>
    }

    @if (loading()) {
      <p class="loading-text">Cargando cartera...</p>
    } @else {
      <div class="summary-bar">
        <div class="summary-item"><span class="summary-label">Total pendiente</span><span class="summary-value warning">$ {{ totalPending() | number:'1.0-0' }}</span></div>
        <div class="summary-item"><span class="summary-label">Total pagado</span><span class="summary-value success">$ {{ totalPaid() | number:'1.0-0' }}</span></div>
      </div>
      <div class="table-card">
        <table>
          <thead>
            <tr>
              <th>Factura</th>
              <th>Concepto</th>
              <th>Período</th>
              <th>Servicios</th>
              <th>Monto</th>
              <th>Vence</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (inv of items(); track inv.id) {
              <tr>
                <td class="mono">{{ inv.invoice_number }}</td>
                <td>{{ inv.concept }}</td>
                <td>{{ inv.service_period_start | date:'MMM y' }}</td>
                <td>{{ inv.services_count }}</td>
                <td class="num">$ {{ inv.amount | number:'1.0-0' }}</td>
                <td>{{ inv.due_date | date:'shortDate' }}</td>
                <td><span class="badge" [class]="'badge-' + inv.status">{{ inv.status }}</span></td>
                <td>
                  <button class="btn-icon" title="Ver detalle" (click)="selectedItem = inv"><i class="fi fi-rr-eye"></i></button>
                </td>
              </tr>
            } @empty {
              <tr><td colspan="8" class="empty-row">Sin facturas</td></tr>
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
    .amount { font-size: 1.1rem; font-weight: 700; color: #0093D1; }
    .filter-select { max-width: 200px; }
    .summary-bar {
      display: flex; gap: 2rem; padding: 1rem 1.25rem; background: #fff; border-radius: 10px;
      box-shadow: 0 1px 4px rgba(0,0,0,0.05); margin-bottom: 1rem;
    }
    .summary-item { display: flex; flex-direction: column; }
    .summary-label { font-size: 0.75rem; color: #888; text-transform: uppercase; }
    .summary-value { font-size: 1.3rem; font-weight: 700; &.warning { color: #F59E0B; } &.success { color: #10B981; } }
  `],
})
export class PsCarteraComponent implements OnInit {
  items = signal<any[]>([]);
  loading = signal(true);
  selectedItem: any = null;
  statusFilter = '';

  constructor(private api: ApiService) {}
  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    const params: Record<string, string> = {};
    if (this.statusFilter) params['status'] = this.statusFilter;
    this.api.getPsInvoices(params).subscribe({
      next: (r) => { this.items.set(r.data || r); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  totalPending = () => this.items().filter(i => i.status === 'pending' || i.status === 'approved').reduce((s, i) => s + +i.amount, 0);
  totalPaid = () => this.items().filter(i => i.status === 'paid').reduce((s, i) => s + +i.amount, 0);
}
