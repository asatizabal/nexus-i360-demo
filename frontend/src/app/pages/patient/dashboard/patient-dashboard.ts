import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { PatientApiService } from '../../../core/services/patient-api.service';

@Component({
  selector: 'app-patient-dashboard',
  standalone: true,
  imports: [CommonModule, DatePipe, DecimalPipe],
  template: `
    <div class="patient-page">
      @if (loading()) {
        <div class="loading">Cargando tu información de salud...</div>
      } @else if (data()) {
        <!-- Greeting -->
        <div class="greeting-card">
          <h2>Hola, {{ data().affiliate.name }} 👋</h2>
          <p>{{ data().affiliate.regime }} · {{ data().affiliate.category }}</p>
        </div>

        <!-- Quick stats -->
        <div class="stats-grid">
          <div class="stat-card stat-green">
            <i class="fi fi-rr-wallet"></i>
            <div class="stat-value">\$ {{ data().wallet.balance | number:'1.0-0' }}</div>
            <div class="stat-label">Saldo Wallet</div>
          </div>
          <div class="stat-card stat-blue">
            <i class="fi fi-rr-calendar"></i>
            <div class="stat-value">{{ data().appointments.length }}</div>
            <div class="stat-label">Próximas citas</div>
          </div>
          <div class="stat-card stat-orange">
            <i class="fi fi-rr-time-quarter-past"></i>
            <div class="stat-value">{{ data().pending_authorizations }}</div>
            <div class="stat-label">Autorizaciones pendientes</div>
          </div>
          <div class="stat-card stat-red">
            <i class="fi fi-rr-bell"></i>
            <div class="stat-value">{{ data().alerts.unread_count }}</div>
            <div class="stat-label">Alertas sin leer</div>
          </div>
        </div>

        <!-- AI Health Summary -->
        <div class="section-card ai-card">
          <div class="section-header">
            <h3><i class="fi fi-rr-brain"></i> Tu salud explicada por IA</h3>
            <span class="ai-badge">IA</span>
          </div>
          <div class="ai-content">
            <p>{{ data().ai.clinical_explanation }}</p>
          </div>
          @if (data().ai.risk) {
            <div class="risk-indicator" [class]="'risk-' + data().ai.risk.level">
              <span class="risk-label">Nivel de riesgo:</span>
              <span class="risk-level">{{ data().ai.risk.level | uppercase }}</span>
              <span class="risk-score">{{ data().ai.risk.score }}/100</span>
            </div>
          }
        </div>

        <!-- Active conditions -->
        @if (data().conditions.length > 0) {
          <div class="section-card">
            <h3><i class="fi fi-rr-stethoscope"></i> Condiciones activas</h3>
            <div class="item-list">
              @for (c of data().conditions; track c.diagnosis_code) {
                <div class="item-row">
                  <div class="item-info">
                    <strong>{{ c.diagnosis_description }}</strong>
                    <span class="item-sub">{{ c.diagnosis_code }} · {{ c.type }}</span>
                  </div>
                </div>
              }
            </div>
          </div>
        }

        <!-- Current medications -->
        @if (data().medications.length > 0) {
          <div class="section-card">
            <h3><i class="fi fi-rr-capsules"></i> Medicamentos actuales</h3>
            <div class="item-list">
              @for (m of data().medications; track m.medication_code) {
                <div class="item-row">
                  <div class="item-info">
                    <strong>{{ m.medication_name }}</strong>
                    <span class="item-sub">Cantidad: {{ m.quantity }} · {{ m.status }}</span>
                  </div>
                  <span class="status" [class]="'status-' + m.status">{{ m.status }}</span>
                </div>
              }
            </div>
          </div>
        }

        <!-- Upcoming appointments -->
        @if (data().appointments.length > 0) {
          <div class="section-card">
            <h3><i class="fi fi-rr-calendar"></i> Próximas citas</h3>
            <div class="item-list">
              @for (a of data().appointments; track a.id) {
                <div class="item-row">
                  <div class="item-info">
                    <strong>{{ a.specialty }}</strong>
                    <span class="item-sub">{{ a.scheduled_at | date:'d MMM yyyy, h:mm a' }} · {{ a.provider?.name }}</span>
                  </div>
                  <span class="status status-scheduled">{{ a.status }}</span>
                </div>
              }
            </div>
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .patient-page { padding: 1rem; max-width: 800px; margin: 0 auto; }
    .loading { text-align: center; padding: 3rem 1rem; color: #666; }

    .greeting-card {
      background: linear-gradient(135deg, #00b894, #00796b); color: #fff;
      border-radius: 16px; padding: 1.5rem; margin-bottom: 1rem;
      h2 { margin: 0 0 0.25rem; font-size: 1.3rem; }
      p { margin: 0; opacity: 0.85; font-size: 0.875rem; }
    }

    .stats-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; margin-bottom: 1rem; }
    .stat-card {
      background: #fff; border-radius: 12px; padding: 1rem; text-align: center;
      box-shadow: 0 2px 8px rgba(0,0,0,0.06);
      i { font-size: 1.5rem; margin-bottom: 0.25rem; }
      .stat-value { font-size: 1.5rem; font-weight: 700; }
      .stat-label { font-size: 0.75rem; color: #666; margin-top: 0.125rem; }
    }
    .stat-green { border-left: 3px solid #00b894; i, .stat-value { color: #00b894; } }
    .stat-blue { border-left: 3px solid #0093D1; i, .stat-value { color: #0093D1; } }
    .stat-orange { border-left: 3px solid #f39c12; i, .stat-value { color: #f39c12; } }
    .stat-red { border-left: 3px solid #d63031; i, .stat-value { color: #d63031; } }

    .section-card {
      background: #fff; border-radius: 12px; padding: 1.25rem; margin-bottom: 1rem;
      box-shadow: 0 2px 8px rgba(0,0,0,0.06);
      h3 { margin: 0 0 1rem; font-size: 1rem; color: #333; display: flex; align-items: center; gap: 0.5rem;
        i { color: #00b894; }
      }
    }
    .ai-card { border: 1px solid #e0f2f1; }
    .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;
      h3 { margin: 0; }
    }
    .ai-badge { background: linear-gradient(135deg, #00b894, #00796b); color: #fff; font-size: 0.7rem; font-weight: 700; padding: 2px 8px; border-radius: 10px; }
    .ai-content { font-size: 0.9rem; color: #555; line-height: 1.6; white-space: pre-line; }

    .risk-indicator {
      margin-top: 1rem; padding: 0.75rem; border-radius: 8px; display: flex; align-items: center; gap: 0.5rem; font-size: 0.85rem;
      .risk-label { color: #666; }
      .risk-level { font-weight: 700; text-transform: uppercase; }
      .risk-score { margin-left: auto; font-weight: 600; }
    }
    .risk-bajo { background: #f0fdf4; .risk-level, .risk-score { color: #00b894; } }
    .risk-medio { background: #fffbeb; .risk-level, .risk-score { color: #f39c12; } }
    .risk-alto { background: #fff5f5; .risk-level, .risk-score { color: #e17055; } }
    .risk-critico { background: #fff0f0; .risk-level, .risk-score { color: #d63031; } }

    .item-list { display: flex; flex-direction: column; gap: 0.5rem; }
    .item-row {
      display: flex; justify-content: space-between; align-items: center; padding: 0.75rem;
      border: 1px solid #f0f0f0; border-radius: 8px;
    }
    .item-info {
      display: flex; flex-direction: column; gap: 2px;
      strong { font-size: 0.9rem; color: #333; }
    }
    .item-sub { font-size: 0.8rem; color: #999; }
    .status { font-size: 0.75rem; font-weight: 600; padding: 3px 10px; border-radius: 12px; }
    .status-pending, .status-scheduled { background: #fff8e1; color: #f39c12; }
    .status-dispensed, .status-confirmed { background: #e8f5e9; color: #00b894; }
    .status-approved { background: #e0f7fa; color: #0093D1; }

    @media (min-width: 600px) { .stats-grid { grid-template-columns: repeat(4, 1fr); } }
  `],
})
export class PatientDashboardComponent implements OnInit {
  data = signal<any>(null);
  loading = signal(true);

  constructor(private patientApi: PatientApiService, private router: Router) {}

  ngOnInit(): void {
    this.patientApi.getDashboard().subscribe({
      next: (res: any) => {
        this.data.set(res.data ?? res);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
