import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { PatientApiService } from '../../../core/services/patient-api.service';

@Component({
  selector: 'app-patient-medications',
  standalone: true,
  imports: [CommonModule, DatePipe],
  template: `
    <div class="patient-page">
      <div class="page-header">
        <h2><i class="fi fi-rr-capsules"></i> Mis Medicamentos</h2>
        @if (pendingCount() > 0) {
          <span class="pending-badge"><i class="fi fi-rr-time-quarter-past"></i> {{ pendingCount() }} pendientes</span>
        }
      </div>

      @if (loading()) {
        <div class="loading">Cargando medicamentos...</div>
      } @else if (medications().length === 0 && history().length === 0) {
        <div class="empty">
          <i class="fi fi-rr-medicine"></i>
          <p>No tienes medicamentos registrados.</p>
        </div>
      } @else {

        <!-- Active medications -->
        @if (medications().length > 0) {
          <div class="section-label">Medicamentos activos</div>
          <div class="med-list">
            @for (med of medications(); track med.medication_name) {
              <div class="med-card" (click)="toggleExpand(med)">
                <div class="med-top">
                  <div class="med-icon" [class.pending]="med.status === 'pending'">
                    <i class="fi fi-rr-capsules"></i>
                  </div>
                  <div class="med-info">
                    <h4>{{ med.medication_name }}</h4>
                    <p class="med-code">{{ med.medication_code }}</p>
                  </div>
                  <span class="status" [class]="'status-' + med.status">{{ med.status === 'dispensed' ? 'Entregado' : 'Pendiente' }}</span>
                </div>
                <div class="med-details">
                  <div class="detail-row">
                    <span><i class="fi fi-rr-box-open"></i> Cantidad: {{ med.quantity }}</span>
                    <span><i class="fi fi-rr-refresh"></i> Entregas: {{ med.total_deliveries }}</span>
                  </div>
                  @if (med.dispensed_at) {
                    <div class="detail-row">
                      <span><i class="fi fi-rr-calendar-check"></i> Última entrega: {{ med.dispensed_at | date:'d MMM yyyy' }}</span>
                    </div>
                  }
                  @if (med.next_pickup_estimate) {
                    <div class="next-pickup">
                      <i class="fi fi-rr-calendar-clock"></i> Próximo retiro estimado: <strong>{{ med.next_pickup_estimate | date:'d MMM yyyy' }}</strong>
                    </div>
                  }
                  @if (med.pharmacy_name) {
                    <div class="pharmacy">
                      <i class="fi fi-rr-building"></i> {{ med.pharmacy_name }}
                      @if (med.pharmacy_address) { — {{ med.pharmacy_address }} }
                    </div>
                  }
                </div>
              </div>
            }
          </div>
        }

        <!-- Cancelled / History -->
        @if (history().length > 0) {
          <div class="section-label">Historial</div>
          <div class="med-list">
            @for (med of history(); track med.medication_name) {
              <div class="med-card past">
                <div class="med-top">
                  <div class="med-icon past">
                    <i class="fi fi-rr-capsules"></i>
                  </div>
                  <div class="med-info">
                    <h4>{{ med.medication_name }}</h4>
                    <p class="med-code">{{ med.medication_code }}</p>
                  </div>
                  <span class="status status-cancelled">Cancelado</span>
                </div>
              </div>
            }
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .patient-page { padding: 1rem; max-width: 800px; margin: 0 auto; }
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;
      h2 { font-size: 1.2rem; color: #333; display: flex; align-items: center; gap: 0.5rem; margin: 0; i { color: #00b894; } }
    }
    .pending-badge { font-size: 0.8rem; color: #f39c12; background: #fff8e1; padding: 4px 10px; border-radius: 12px; display: flex; align-items: center; gap: 0.3rem; font-weight: 600; }
    .loading, .empty { text-align: center; padding: 3rem 1rem; color: #666;
      i { font-size: 3rem; color: #ddd; display: block; margin-bottom: 1rem; }
    }
    .section-label { font-size: 0.8rem; font-weight: 700; color: #999; text-transform: uppercase; letter-spacing: 0.5px; margin: 1.25rem 0 0.5rem; }
    .med-list { display: flex; flex-direction: column; gap: 0.75rem; }
    .med-card { background: #fff; border-radius: 12px; padding: 1rem; box-shadow: 0 2px 8px rgba(0,0,0,0.06); cursor: pointer; transition: box-shadow 0.2s;
      &:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.1); }
      &.past { opacity: 0.6; }
    }
    .med-top { display: flex; align-items: center; gap: 0.75rem; }
    .med-icon { width: 40px; height: 40px; border-radius: 10px; background: #e8f5e9; display: flex; align-items: center; justify-content: center;
      i { color: #00b894; font-size: 1.1rem; }
      &.pending { background: #fff8e1; i { color: #f39c12; } }
      &.past { background: #f5f5f5; i { color: #999; } }
    }
    .med-info { flex: 1;
      h4 { margin: 0; font-size: 0.95rem; color: #333; }
      .med-code { margin: 0; font-size: 0.75rem; color: #999; }
    }
    .status { font-size: 0.75rem; font-weight: 600; padding: 3px 10px; border-radius: 12px; }
    .status-dispensed { background: #e8f5e9; color: #1a8a4a; }
    .status-pending { background: #fff8e1; color: #f39c12; }
    .status-cancelled { background: #f5f5f5; color: #999; }
    .med-details { margin-top: 0.75rem; padding-top: 0.75rem; border-top: 1px solid #f0f0f0; }
    .detail-row { display: flex; flex-wrap: wrap; gap: 1rem; margin-bottom: 0.35rem;
      span { font-size: 0.8rem; color: #666; display: flex; align-items: center; gap: 0.3rem;
        i { color: #999; }
      }
    }
    .next-pickup { font-size: 0.85rem; color: #00796b; background: #e0f2f1; padding: 0.5rem 0.75rem; border-radius: 8px; margin-top: 0.5rem; display: flex; align-items: center; gap: 0.4rem;
      i { font-size: 0.9rem; }
    }
    .pharmacy { font-size: 0.8rem; color: #666; margin-top: 0.5rem; display: flex; align-items: center; gap: 0.3rem;
      i { color: #999; }
    }
  `],
})
export class PatientMedicationsComponent implements OnInit {
  medications = signal<any[]>([]);
  history = signal<any[]>([]);
  pendingCount = signal(0);
  loading = signal(true);

  constructor(private api: PatientApiService) {}

  ngOnInit(): void {
    this.api.getMedications().subscribe({
      next: (r: any) => {
        const data = r.data ?? r;
        this.medications.set(data.active_medications || []);
        this.history.set(data.history || []);
        this.pendingCount.set(data.pending_count || 0);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  toggleExpand(_med: any): void {
    // future: expand/collapse detail
  }
}
