import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, DecimalPipe, DatePipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'app-ps-dashboard',
  standalone: true,
  imports: [CommonModule, DecimalPipe, DatePipe, RouterModule, PageHeaderComponent],
  template: `
    <app-page-header title="Portal Prestador" subtitle="Dashboard de cartera, pagos y servicios"></app-page-header>

    @if (loading()) {
      <p class="loading-text">Cargando dashboard...</p>
    } @else if (data()) {
      <div class="provider-banner">
        <i class="fi fi-rr-building"></i>
        <div>
          <h2>{{ data().provider.name }}</h2>
          <span>NIT: {{ data().provider.nit }} · {{ data().provider.city }} · {{ data().provider.type }}</span>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card warning">
          <div class="kpi-icon"><i class="fi fi-rr-file-invoice-dollar"></i></div>
          <div class="kpi-info">
            <span class="kpi-label">Cartera pendiente</span>
            <span class="kpi-value">$ {{ data().cartera.total_pendiente | number:'1.0-0' }}</span>
            <span class="kpi-sub">{{ data().cartera.facturas_pendientes }} facturas</span>
          </div>
        </div>
        <div class="kpi-card success">
          <div class="kpi-icon"><i class="fi fi-rr-check-circle"></i></div>
          <div class="kpi-info">
            <span class="kpi-label">Total pagado</span>
            <span class="kpi-value">$ {{ data().cartera.total_pagado | number:'1.0-0' }}</span>
            <span class="kpi-sub">{{ data().cartera.facturas_pagadas }} facturas</span>
          </div>
        </div>
        <div class="kpi-card primary">
          <div class="kpi-icon"><i class="fi fi-rr-bank"></i></div>
          <div class="kpi-info">
            <span class="kpi-label">Pagos Bre-B recibidos</span>
            <span class="kpi-value">$ {{ data().pagos.total_recibido | number:'1.0-0' }}</span>
            <span class="kpi-sub">{{ data().pagos.pagos_count }} transferencias</span>
          </div>
        </div>
        <div class="kpi-card info">
          <div class="kpi-icon"><i class="fi fi-rr-stethoscope"></i></div>
          <div class="kpi-info">
            <span class="kpi-label">Servicios este mes</span>
            <span class="kpi-value">{{ data().servicios.autorizaciones_mes }}</span>
            <span class="kpi-sub">{{ data().servicios.autorizaciones }} total</span>
          </div>
        </div>
      </div>

      <div class="two-col">
        <div class="table-card">
          <div class="table-header">
            <h3>Facturas recientes</h3>
            <a routerLink="/ps-cartera" class="link">Ver todas →</a>
          </div>
          <table>
            <thead>
              <tr><th>Factura</th><th>Concepto</th><th>Monto</th><th>Estado</th></tr>
            </thead>
            <tbody>
              @for (inv of data().recent_invoices; track inv.id) {
                <tr>
                  <td class="mono">{{ inv.invoice_number }}</td>
                  <td>{{ inv.concept }}</td>
                  <td class="num">$ {{ inv.amount | number:'1.0-0' }}</td>
                  <td><span class="badge" [class]="'badge-' + inv.status">{{ inv.status }}</span></td>
                </tr>
              } @empty {
                <tr><td colspan="4" class="empty-row">Sin facturas</td></tr>
              }
            </tbody>
          </table>
        </div>

        <div class="table-card">
          <div class="table-header">
            <h3>Últimos pagos</h3>
            <a routerLink="/ps-pagos" class="link">Ver todos →</a>
          </div>
          <table>
            <thead>
              <tr><th>Referencia</th><th>Monto</th><th>Estado</th><th>Fecha</th></tr>
            </thead>
            <tbody>
              @for (p of data().recent_payments; track p.id) {
                <tr>
                  <td class="mono">{{ p.reference }}</td>
                  <td class="num">$ {{ p.amount | number:'1.0-0' }}</td>
                  <td><span class="badge badge-approved">{{ p.status }}</span></td>
                  <td>{{ p.created_at | date:'shortDate' }}</td>
                </tr>
              } @empty {
                <tr><td colspan="4" class="empty-row">Sin pagos</td></tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    } @else {
      <div class="form-card">
        <p>No se pudo cargar la información. Verifique que su usuario esté vinculado a un prestador.</p>
      </div>
    }
  `,
  styles: [`
    @import '../shared-page.scss';
    .provider-banner {
      display: flex; align-items: center; gap: 1rem; padding: 1.25rem; margin-bottom: 1.25rem;
      background: linear-gradient(135deg, #0093D1 0%, #00BA88 100%); border-radius: 12px; color: #fff;
      i { font-size: 2rem; }
      h2 { margin: 0; font-size: 1.3rem; }
      span { font-size: 0.85rem; opacity: 0.9; }
    }
    .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; margin-bottom: 1.5rem; }
    .kpi-card {
      background: #fff; border-radius: 12px; padding: 1.25rem; box-shadow: 0 1px 6px rgba(0,0,0,0.06);
      display: flex; align-items: center; gap: 1rem;
      &.warning { border-left: 4px solid #F59E0B; }
      &.success { border-left: 4px solid #10B981; }
      &.primary { border-left: 4px solid #0093D1; }
      &.info { border-left: 4px solid #8B5CF6; }
    }
    .kpi-icon { font-size: 1.5rem; color: #555; }
    .kpi-info { display: flex; flex-direction: column; }
    .kpi-label { font-size: 0.75rem; color: #888; text-transform: uppercase; letter-spacing: 0.03em; }
    .kpi-value { font-size: 1.5rem; font-weight: 700; color: #222; }
    .kpi-sub { font-size: 0.8rem; color: #999; }
    .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem; }
    @media (max-width: 900px) { .two-col { grid-template-columns: 1fr; } }
    .table-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem; h3 { margin: 0; } }
    .link { color: #0093D1; text-decoration: none; font-size: 0.85rem; &:hover { text-decoration: underline; } }
    .mono { font-family: monospace; font-size: 0.8rem; }
    .num { font-weight: 600; white-space: nowrap; }
  `],
})
export class PsDashboardComponent implements OnInit {
  data = signal<any>(null);
  loading = signal(true);

  constructor(private api: ApiService) {}
  ngOnInit(): void {
    this.api.getPsDashboard().subscribe({
      next: (d) => { this.data.set(d); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }
}
