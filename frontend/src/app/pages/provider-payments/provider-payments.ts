import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, DecimalPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'app-provider-payments',
  standalone: true,
  imports: [CommonModule, DecimalPipe, DatePipe, FormsModule, PageHeaderComponent],
  template: `
    <app-page-header title="Pagos a Prestadores" subtitle="Gestión de cartera, aprobación y pago Bre-B a IPS">
      <button class="btn-primary" (click)="openCreate()">
        <i class="fi fi-rr-file-invoice-dollar"></i> Nueva factura
      </button>
    </app-page-header>

    <!-- Resumen -->
    @if (summary()) {
      <div class="summary-grid">
        <div class="summary-card warning">
          <span class="s-label">Total pendiente</span>
          <span class="s-value">$ {{ summary().total_pendiente | number:'1.0-0' }}</span>
          <span class="s-sub">{{ summary().facturas_pendientes }} facturas</span>
        </div>
        <div class="summary-card success">
          <span class="s-label">Total pagado</span>
          <span class="s-value">$ {{ summary().total_pagado | number:'1.0-0' }}</span>
          <span class="s-sub">{{ summary().facturas_pagadas }} facturas</span>
        </div>
      </div>
    }

    <!-- Formulario crear factura -->
    @if (showForm) {
      <div class="form-card">
        <h3>Crear factura para prestador</h3>
        <div class="form-grid">
          <select [(ngModel)]="form.provider_id" class="input">
            <option value="">Seleccionar prestador</option>
            @for (p of providers(); track p.id) {
              <option [value]="p.id">{{ p.name }} — {{ p.nit }}</option>
            }
          </select>
          <input [(ngModel)]="form.concept" placeholder="Concepto" class="input" />
          <input [(ngModel)]="form.amount" placeholder="Monto (COP)" type="number" class="input" />
          <input [(ngModel)]="form.service_period_start" type="date" class="input" placeholder="Período desde" />
          <input [(ngModel)]="form.service_period_end" type="date" class="input" placeholder="Período hasta" />
          <input [(ngModel)]="form.due_date" type="date" class="input" placeholder="Fecha vencimiento" />
          <input [(ngModel)]="form.services_count" type="number" placeholder="Cant. servicios" class="input" />
          <input [(ngModel)]="form.notes" placeholder="Notas" class="input" />
        </div>
        <div class="form-actions">
          <button class="btn-primary" (click)="createInvoice()" [disabled]="saving()">Crear factura</button>
          <button class="btn-secondary" (click)="showForm = false">Cancelar</button>
        </div>
      </div>
    }

    <!-- Detalle -->
    @if (selectedItem) {
      <div class="detail-panel">
        <h3>Detalle de factura <button class="btn-icon" (click)="selectedItem = null"><i class="fi fi-rr-cross-small"></i></button></h3>
        <div class="detail-grid">
          <div class="detail-item"><label>N° Factura</label><span>{{ selectedItem.invoice_number }}</span></div>
          <div class="detail-item"><label>Prestador</label><span>{{ selectedItem.provider?.name }} ({{ selectedItem.provider?.nit }})</span></div>
          <div class="detail-item"><label>Concepto</label><span>{{ selectedItem.concept }}</span></div>
          <div class="detail-item"><label>Período</label><span>{{ selectedItem.service_period_start | date:'mediumDate' }} — {{ selectedItem.service_period_end | date:'mediumDate' }}</span></div>
          <div class="detail-item"><label>Monto</label><span class="amount">$ {{ selectedItem.amount | number:'1.0-0' }} COP</span></div>
          <div class="detail-item"><label>Servicios</label><span>{{ selectedItem.services_count }}</span></div>
          <div class="detail-item"><label>Estado</label><span class="badge" [class]="'badge-' + selectedItem.status">{{ selectedItem.status }}</span></div>
          <div class="detail-item"><label>Vence</label><span>{{ selectedItem.due_date | date:'mediumDate' }}</span></div>
          <div class="detail-item"><label>Pagado</label><span>{{ selectedItem.paid_at ? (selectedItem.paid_at | date:'medium') : 'No pagado' }}</span></div>
          <div class="detail-item"><label>Bre-B Key</label><span>{{ selectedItem.provider?.bre_b_key || '-' }}</span></div>
          <div class="detail-item"><label>Notas</label><span>{{ selectedItem.notes || '-' }}</span></div>
        </div>
        @if (selectedItem.status === 'pending' || selectedItem.status === 'approved') {
          <div class="detail-actions">
            @if (selectedItem.status === 'pending') {
              <button class="btn-primary" (click)="approveInvoice(selectedItem.id)" [disabled]="paying()">
                <i class="fi fi-rr-check"></i> Aprobar
              </button>
            }
            <button class="btn-success" (click)="payInvoice(selectedItem.id)" [disabled]="paying()">
              <i class="fi fi-rr-bank"></i> Pagar vía Bre-B
            </button>
          </div>
        }
      </div>
    }

    <!-- Confirmación de pago -->
    @if (confirmingPay) {
      <div class="confirm-overlay" (click)="confirmingPay = null">
        <div class="confirm-dialog" (click)="$event.stopPropagation()">
          <h3><i class="fi fi-rr-bank"></i> Confirmar pago Bre-B</h3>
          <p>¿Desea pagar <strong>$ {{ confirmingPay.amount | number:'1.0-0' }} COP</strong> a <strong>{{ confirmingPay.provider?.name }}</strong> (Bre-B: <code>{{ confirmingPay.provider?.bre_b_key }}</code>)?</p>
          <p class="confirm-invoice">Factura: {{ confirmingPay.invoice_number }} — {{ confirmingPay.concept }}</p>
          <div class="confirm-actions">
            <button class="btn-secondary" (click)="confirmingPay = null">Cancelar</button>
            <button class="btn-success" (click)="confirmPay()" [disabled]="paying()">
              {{ paying() ? 'Procesando...' : 'Confirmar pago Bre-B' }}
            </button>
          </div>
        </div>
      </div>
    }

    <!-- Filtro y tabla -->
    <div class="filter-bar">
      <select [(ngModel)]="statusFilter" (ngModelChange)="load()" class="input filter-select">
        <option value="">Todos</option>
        <option value="pending">Pendientes</option>
        <option value="approved">Aprobadas</option>
        <option value="paid">Pagadas</option>
      </select>
    </div>

    @if (loading()) {
      <p class="loading-text">Cargando facturas...</p>
    } @else {
      <div class="table-card">
        <table>
          <thead>
            <tr>
              <th>Factura</th>
              <th>Prestador</th>
              <th>Concepto</th>
              <th>Monto</th>
              <th>Vence</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (inv of items(); track inv.id) {
              <tr [class.highlight]="inv.status === 'pending' || inv.status === 'approved'">
                <td class="mono">{{ inv.invoice_number }}</td>
                <td>{{ inv.provider?.name }}</td>
                <td>{{ inv.concept }}</td>
                <td class="num">$ {{ inv.amount | number:'1.0-0' }}</td>
                <td>{{ inv.due_date | date:'shortDate' }}</td>
                <td><span class="badge" [class]="'badge-' + inv.status">{{ inv.status }}</span></td>
                <td>
                  <div class="actions-cell">
                    <button class="btn-icon" title="Ver detalle" (click)="selectedItem = inv"><i class="fi fi-rr-eye"></i></button>
                    @if (inv.status === 'pending') {
                      <button class="btn-icon" title="Aprobar" (click)="approveInvoice(inv.id)"><i class="fi fi-rr-check"></i></button>
                    }
                    @if (inv.status === 'pending' || inv.status === 'approved') {
                      <button class="btn-icon success" title="Pagar Bre-B" (click)="confirmingPay = inv"><i class="fi fi-rr-bank"></i></button>
                    }
                  </div>
                </td>
              </tr>
            } @empty {
              <tr><td colspan="7" class="empty-row">Sin facturas</td></tr>
            }
          </tbody>
        </table>
      </div>
    }

    <!-- Toast de éxito -->
    @if (paymentSuccess()) {
      <div class="toast-success">
        <i class="fi fi-rr-check-circle"></i> {{ paymentSuccess() }}
      </div>
    }
  `,
  styles: [`
    @import '../shared-page.scss';
    .mono { font-family: monospace; font-size: 0.8rem; }
    .num { font-weight: 600; white-space: nowrap; }
    .amount { font-size: 1.1rem; font-weight: 700; color: #0093D1; }
    .summary-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1.25rem; }
    .summary-card {
      background: #fff; border-radius: 10px; padding: 1.25rem; box-shadow: 0 1px 4px rgba(0,0,0,0.05);
      display: flex; flex-direction: column;
      &.warning { border-left: 4px solid #F59E0B; }
      &.success { border-left: 4px solid #10B981; }
    }
    .s-label { font-size: 0.75rem; color: #888; text-transform: uppercase; }
    .s-value { font-size: 1.5rem; font-weight: 700; color: #222; }
    .s-sub { font-size: 0.8rem; color: #999; }
    .filter-bar { margin-bottom: 1rem; }
    .filter-select { max-width: 200px; }
    .highlight { background: #FFFBEB; }
    .detail-actions { display: flex; gap: 0.75rem; margin-top: 1rem; padding-top: 1rem; border-top: 1px solid #eee; }
    .btn-success { background: #10B981; color: #fff; border: none; padding: 0.6rem 1.25rem; border-radius: 8px; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; font-weight: 600; &:hover { background: #059669; } &:disabled { opacity: 0.6; cursor: not-allowed; } }
    .btn-icon.success { color: #10B981; }
    .confirm-invoice { font-size: 0.9rem; color: #666; margin-top: 0.5rem; }
    code { background: #F3F4F6; padding: 2px 6px; border-radius: 4px; font-size: 0.85rem; }
    .toast-success {
      position: fixed; bottom: 2rem; right: 2rem; background: #10B981; color: #fff;
      padding: 1rem 1.5rem; border-radius: 10px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      display: flex; align-items: center; gap: 0.5rem; font-weight: 600; z-index: 1000;
      animation: slideIn 0.3s ease;
    }
    @keyframes slideIn { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
  `],
})
export class ProviderPaymentsComponent implements OnInit {
  items = signal<any[]>([]);
  providers = signal<any[]>([]);
  summary = signal<any>(null);
  loading = signal(true);
  saving = signal(false);
  paying = signal(false);
  paymentSuccess = signal<string | null>(null);
  showForm = false;
  statusFilter = '';
  selectedItem: any = null;
  confirmingPay: any = null;
  form: any = {};

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.load();
    this.loadSummary();
    this.api.getProviders({ per_page: '100' }).subscribe({
      next: (r) => this.providers.set(r.data || r),
    });
  }

  load(): void {
    this.loading.set(true);
    const params: Record<string, string> = {};
    if (this.statusFilter) params['status'] = this.statusFilter;
    this.api.getProviderInvoices(params).subscribe({
      next: (r) => { this.items.set(r.data || r); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  loadSummary(): void {
    this.api.getProviderInvoicesSummary().subscribe({
      next: (s) => this.summary.set(s),
    });
  }

  openCreate(): void {
    this.form = { provider_id: '', concept: '', amount: null, service_period_start: '', service_period_end: '', due_date: '', services_count: null, notes: '' };
    this.showForm = true;
  }

  createInvoice(): void {
    this.saving.set(true);
    this.api.createProviderInvoice(this.form).subscribe({
      next: () => { this.showForm = false; this.saving.set(false); this.load(); this.loadSummary(); },
      error: () => this.saving.set(false),
    });
  }

  approveInvoice(id: number): void {
    this.api.approveProviderInvoice(id).subscribe({
      next: () => { this.load(); this.loadSummary(); if (this.selectedItem?.id === id) this.selectedItem = null; },
    });
  }

  payInvoice(id: number): void {
    const inv = this.items().find(i => i.id === id);
    if (inv) this.confirmingPay = inv;
  }

  confirmPay(): void {
    if (!this.confirmingPay) return;
    const id = this.confirmingPay.id;
    this.paying.set(true);
    this.api.payProviderInvoice(id).subscribe({
      next: (r) => {
        this.confirmingPay = null;
        this.selectedItem = null;
        this.paying.set(false);
        this.paymentSuccess.set(r.message || 'Pago realizado exitosamente');
        setTimeout(() => this.paymentSuccess.set(null), 5000);
        this.load();
        this.loadSummary();
      },
      error: () => { this.paying.set(false); this.confirmingPay = null; },
    });
  }
}
