import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, DecimalPipe, PageHeaderComponent],
  template: `
    <app-page-header title="Reportes" subtitle="Resumen ejecutivo e indicadores de gestión"></app-page-header>

    @if (loading()) {
      <p class="loading-text">Generando reportes...</p>
    } @else if (data()) {
      <div class="stat-row">
        <div class="stat-mini accent">
          <span class="stat-mini-label">Total transacciones</span>
          <div class="stat-mini-value">{{ data().transactions_count || 0 }}</div>
        </div>
        <div class="stat-mini accent-green">
          <span class="stat-mini-label">Monto recaudado</span>
          <div class="stat-mini-value">$ {{ data().transactions_amount || 0 | number:'1.0-0' }}</div>
        </div>
        <div class="stat-mini accent-red">
          <span class="stat-mini-label">Total payouts</span>
          <div class="stat-mini-value">{{ data().payouts_count || 0 }}</div>
        </div>
        <div class="stat-mini accent-yellow">
          <span class="stat-mini-label">Monto dispersado</span>
          <div class="stat-mini-value">$ {{ data().payouts_amount || 0 | number:'1.0-0' }}</div>
        </div>
      </div>

      <div class="report-grid">
        <div class="report-card">
          <h3><i class="fi fi-rr-checkbox"></i> Autorizaciones</h3>
          <div class="report-row"><span>Aprobadas</span><strong class="ok">{{ data().authorizations_approved || 0 }}</strong></div>
          <div class="report-row"><span>Pendientes</span><strong class="warn">{{ data().authorizations_pending || 0 }}</strong></div>
          <div class="report-row"><span>Denegadas</span><strong class="danger">{{ data().authorizations_denied || 0 }}</strong></div>
        </div>
        <div class="report-card">
          <h3><i class="fi fi-rr-envelope"></i> PQRD</h3>
          <div class="report-row"><span>Abiertas</span><strong class="warn">{{ data().pqrds_open || 0 }}</strong></div>
          <div class="report-row"><span>Resueltas</span><strong class="ok">{{ data().pqrds_resolved || 0 }}</strong></div>
          <div class="report-row"><span>Vencidas</span><strong class="danger">{{ data().pqrds_overdue || 0 }}</strong></div>
        </div>
        <div class="report-card">
          <h3><i class="fi fi-rr-folder-open"></i> Casos</h3>
          <div class="report-row"><span>Abiertos</span><strong class="warn">{{ data().cases_open || 0 }}</strong></div>
          <div class="report-row"><span>Cerrados</span><strong class="ok">{{ data().cases_closed || 0 }}</strong></div>
          <div class="report-row"><span>Escalados</span><strong class="danger">{{ data().cases_escalated || 0 }}</strong></div>
        </div>
        <div class="report-card">
          <h3><i class="fi fi-rr-building"></i> Red prestadora</h3>
          <div class="report-row"><span>Prestadores activos</span><strong class="ok">{{ data().providers_active || 0 }}</strong></div>
          <div class="report-row"><span>Usuarios totales</span><strong>{{ data().users_total || 0 }}</strong></div>
          <div class="report-row"><span>Regionales</span><strong>{{ data().regionals_count || 0 }}</strong></div>
        </div>
      </div>
    } @else {
      <p class="loading-text">No se pudieron cargar los reportes</p>
    }
  `,
  styles: [`
    @import '../shared-page.scss';
    .report-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1.25rem; }
    .report-card {
      background: #fff; border-radius: 10px; padding: 1.25rem;
      box-shadow: 0 1px 4px rgba(0,0,0,0.06);
      h3 {
        margin: 0 0 0.75rem; font-size: 0.9rem; color: #555;
        display: flex; align-items: center; gap: 0.4rem;
        i { color: #0093D1; }
      }
    }
    .report-row {
      display: flex; justify-content: space-between; padding: 0.35rem 0;
      border-bottom: 1px solid #f0f0f0; font-size: 0.85rem;
      .ok { color: #1a8a4a; }
      .warn { color: #b38600; }
      .danger { color: #FF171F; }
    }
  `],
})
export class ReportsComponent implements OnInit {
  data = signal<any>(null);
  loading = signal(true);

  constructor(private api: ApiService) {}
  ngOnInit(): void {
    this.api.getReportSummary().subscribe({
      next: (d) => { this.data.set(d); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }
}
