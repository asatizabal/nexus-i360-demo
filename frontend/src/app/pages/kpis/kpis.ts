import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { PageHeaderComponent, StatusBadgeComponent } from '../../shared/components';

@Component({
  selector: 'app-kpis',
  standalone: true,
  imports: [CommonModule, DecimalPipe, PageHeaderComponent, StatusBadgeComponent],
  template: `
    <app-page-header title="Semáforo Semanal KPIs" subtitle="Indicadores clave de rendimiento en tiempo real"></app-page-header>

    @if (loading()) {
      <p class="loading">Cargando KPIs...</p>
    } @else if (data()) {
      <div class="kpi-grid">
        <div class="kpi-card" [class.green]="data().semaforo_financiero.porcentaje >= 85"
             [class.yellow]="data().semaforo_financiero.porcentaje >= 50 && data().semaforo_financiero.porcentaje < 85"
             [class.red]="data().semaforo_financiero.porcentaje < 50">
          <h3>Semáforo Financiero</h3>
          <div class="kpi-value">{{ data().semaforo_financiero.porcentaje }}%</div>
          <p>{{ data().semaforo_financiero.pagos_ejecutados }} / {{ data().semaforo_financiero.pagos_planeados }} pagos ejecutados</p>
          <small>Meta: ≥{{ data().semaforo_financiero.meta }}%</small>
        </div>
        <div class="kpi-card">
          <h3>PQRD</h3>
          <div class="kpi-row"><span>Abiertas</span><strong>{{ data().pqrd.open }}</strong></div>
          <div class="kpi-row warn"><span>Vencidas</span><strong>{{ data().pqrd.overdue }}</strong></div>
          <div class="kpi-row ok"><span>Resueltas esta semana</span><strong>{{ data().pqrd.resolved_this_week }}</strong></div>
        </div>
        <div class="kpi-card">
          <h3>Autorizaciones</h3>
          <div class="kpi-row"><span>Pendientes</span><strong>{{ data().autorizaciones.pending }}</strong></div>
          <div class="kpi-row ok"><span>Aprobadas hoy</span><strong>{{ data().autorizaciones.approved_today }}</strong></div>
          <div class="kpi-row warn"><span>Expiradas</span><strong>{{ data().autorizaciones.expired }}</strong></div>
        </div>
        <div class="kpi-card">
          <h3>Casos</h3>
          <div class="kpi-row"><span>Abiertos</span><strong>{{ data().casos.open }}</strong></div>
          <div class="kpi-row warn"><span>Escalados</span><strong>{{ data().casos.escalated }}</strong></div>
          <div class="kpi-row" [class.warn]="data().casos.critical > 0"><span>Críticos</span><strong>{{ data().casos.critical }}</strong></div>
        </div>
        <div class="kpi-card">
          <h3>Red Prestadora</h3>
          <div class="kpi-row ok"><span>Activos</span><strong>{{ data().red_prestadora.active_providers }}</strong></div>
          <div class="kpi-row warn"><span>KYC pendiente</span><strong>{{ data().red_prestadora.kyc_pending }}</strong></div>
        </div>
      </div>
    }
  `,
  styles: [`
    .loading { text-align: center; padding: 3rem; color: #999; }
    .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.25rem; }
    .kpi-card {
      background: #fff; border-radius: 10px; padding: 1.25rem; box-shadow: 0 1px 4px rgba(0,0,0,0.06);
      h3 { margin: 0 0 0.75rem; font-size: 0.9rem; color: #555; }
      &.green { border-left: 4px solid #1a8a4a; }
      &.yellow { border-left: 4px solid #b38600; }
      &.red { border-left: 4px solid #FF171F; }
    }
    .kpi-value { font-size: 2.5rem; font-weight: 700; color: #222; }
    .kpi-row {
      display: flex; justify-content: space-between; padding: 0.35rem 0; border-bottom: 1px solid #f0f0f0;
      font-size: 0.85rem;
      strong { color: #222; }
      &.warn strong { color: #FF171F; }
      &.ok strong { color: #1a8a4a; }
    }
  `],
})
export class KpisComponent implements OnInit {
  data = signal<any>(null);
  loading = signal(true);

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.getKpis().subscribe({
      next: (d) => { this.data.set(d); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }
}
