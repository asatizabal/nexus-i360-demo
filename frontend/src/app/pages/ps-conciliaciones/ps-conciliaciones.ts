import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, DecimalPipe, DatePipe } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'app-ps-conciliaciones',
  standalone: true,
  imports: [CommonModule, DecimalPipe, DatePipe, PageHeaderComponent],
  template: `
    <app-page-header title="Conciliaciones" subtitle="Reporte mensual de facturación y pagos"></app-page-header>

    @if (loading()) {
      <p class="loading-text">Cargando conciliaciones...</p>
    } @else if (data()) {
      <div class="provider-info">
        <strong>{{ data().provider.name }}</strong> · NIT: {{ data().provider.nit }}
      </div>

      <div class="totals-bar">
        <div class="total-item">
          <span class="total-label">Total facturado (6 meses)</span>
          <span class="total-value">$ {{ data().totals.total_facturado | number:'1.0-0' }}</span>
        </div>
        <div class="total-item">
          <span class="total-label">Total pagado</span>
          <span class="total-value success">$ {{ data().totals.total_pagado | number:'1.0-0' }}</span>
        </div>
        <div class="total-item">
          <span class="total-label">Total pendiente</span>
          <span class="total-value warning">$ {{ data().totals.total_pendiente | number:'1.0-0' }}</span>
        </div>
        <div class="total-item">
          <span class="total-label">Servicios totales</span>
          <span class="total-value">{{ data().totals.total_servicios }}</span>
        </div>
      </div>

      <div class="table-card">
        <table>
          <thead>
            <tr>
              <th>Mes</th>
              <th>Facturado</th>
              <th>Pagado</th>
              <th>Pendiente</th>
              <th>Servicios</th>
              <th>% Conciliado</th>
            </tr>
          </thead>
          <tbody>
            @for (m of data().months; track m.month) {
              <tr>
                <td><strong>{{ m.month }}</strong></td>
                <td class="num">$ {{ m.facturado | number:'1.0-0' }}</td>
                <td class="num success-text">$ {{ m.pagado | number:'1.0-0' }}</td>
                <td class="num warning-text">$ {{ m.pendiente | number:'1.0-0' }}</td>
                <td>{{ m.servicios }}</td>
                <td>
                  @if (m.facturado > 0) {
                    <div class="progress-bar">
                      <div class="progress-fill" [style.width.%]="(m.pagado / m.facturado) * 100"></div>
                    </div>
                    <span class="pct">{{ (m.pagado / m.facturado * 100) | number:'1.0-0' }}%</span>
                  } @else {
                    <span class="pct">—</span>
                  }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    } @else {
      <div class="form-card"><p>No se pudo cargar la conciliación.</p></div>
    }
  `,
  styles: [`
    @import '../shared-page.scss';
    .provider-info { padding: 0.75rem 1rem; background: #F3F4F6; border-radius: 8px; margin-bottom: 1rem; font-size: 0.9rem; }
    .totals-bar {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1rem;
      margin-bottom: 1.25rem;
    }
    .total-item {
      background: #fff; padding: 1rem; border-radius: 10px; box-shadow: 0 1px 4px rgba(0,0,0,0.05);
      display: flex; flex-direction: column;
    }
    .total-label { font-size: 0.75rem; color: #888; text-transform: uppercase; }
    .total-value { font-size: 1.4rem; font-weight: 700; color: #222; &.success { color: #10B981; } &.warning { color: #F59E0B; } }
    .num { font-weight: 600; white-space: nowrap; }
    .success-text { color: #10B981; }
    .warning-text { color: #F59E0B; }
    .progress-bar { width: 60px; height: 6px; background: #E5E7EB; border-radius: 3px; display: inline-block; vertical-align: middle; margin-right: 6px; }
    .progress-fill { height: 100%; background: #10B981; border-radius: 3px; transition: width 0.3s; }
    .pct { font-size: 0.8rem; color: #555; }
  `],
})
export class PsConciliacionesComponent implements OnInit {
  data = signal<any>(null);
  loading = signal(true);

  constructor(private api: ApiService) {}
  ngOnInit(): void {
    this.api.getPsReconciliation().subscribe({
      next: (d) => { this.data.set(d); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }
}
