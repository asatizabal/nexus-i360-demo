import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PatientApiService } from '../../../core/services/patient-api.service';

@Component({
  selector: 'app-patient-emergency',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="patient-page">
      <div class="page-header">
        <h2><i class="fi fi-rr-ambulance"></i> Emergencias IA</h2>
      </div>

      <!-- Emergency number banner -->
      <div class="emergency-banner">
        <div class="emergency-icon"><i class="fi fi-rr-phone-call"></i></div>
        <div class="emergency-text">
          <span class="emergency-label">Línea de Emergencias</span>
          <a href="tel:123" class="emergency-number">123</a>
        </div>
        <a href="tel:123" class="btn-call"><i class="fi fi-rr-phone-call"></i> Llamar</a>
      </div>

      <!-- Triage form -->
      <div class="triage-card">
        <div class="triage-header">
          <i class="fi fi-rr-brain"></i>
          <div>
            <h3>Triage inteligente con IA</h3>
            <p>Describe tus síntomas y nuestra IA evaluará la urgencia</p>
          </div>
        </div>

        <div class="form-group">
          <label>¿Qué síntomas presentas?</label>
          <textarea [(ngModel)]="symptoms" rows="4" placeholder="Ej: Dolor de cabeza intenso desde hace 3 horas, mareo, visión borrosa..."></textarea>
        </div>

        <div class="form-group">
          <label>Ciudad (opcional)</label>
          <input type="text" [(ngModel)]="city" placeholder="Tu ciudad para buscar IPS cercanas...">
        </div>

        @if (formError()) {
          <div class="alert-error">{{ formError() }}</div>
        }

        <button class="btn-triage" (click)="runTriage()" [disabled]="loading()">
          @if (loading()) { <i class="fi fi-rr-spinner"></i> Analizando síntomas... }
          @else { <i class="fi fi-rr-stethoscope"></i> Evaluar síntomas }
        </button>
      </div>

      <!-- Triage result -->
      @if (result()) {
        <div class="result-section">
          <!-- Severity indicator -->
          <div class="severity-card" [class]="severityClass()">
            <div class="severity-gauge">
              <div class="severity-number">{{ result().triage.severity }}</div>
              <div class="severity-scale">/10</div>
            </div>
            <div class="severity-info">
              <h4>{{ result().triage.level }}</h4>
              <p>{{ result().triage.description }}</p>
            </div>
          </div>

          <!-- Recommendation -->
          @if (result().triage.recommendation) {
            <div class="rec-card">
              <h4><i class="fi fi-rr-clipboard-list-check"></i> Recomendación</h4>
              <p>{{ result().triage.recommendation }}</p>
            </div>
          }

          <!-- Nearby providers -->
          @if (result().nearby_providers && result().nearby_providers.length > 0) {
            <div class="providers-section">
              <h4><i class="fi fi-rr-hospital"></i> IPS de emergencia cercanas</h4>
              <div class="prov-list">
                @for (prov of result().nearby_providers; track prov.id) {
                  <div class="prov-row">
                    <div class="prov-info">
                      <strong>{{ prov.name }}</strong>
                      <span>{{ prov.city }} · {{ prov.type }}</span>
                    </div>
                    @if (prov.phone) {
                      <a [href]="'tel:' + prov.phone" class="btn-phone"><i class="fi fi-rr-phone-call"></i></a>
                    }
                  </div>
                }
              </div>
            </div>
          }

          <!-- Warning banner -->
          <div class="warning-card">
            <i class="fi fi-rr-triangle-warning"></i>
            <p>Esta evaluación es orientativa y no reemplaza la atención médica profesional. Si tu situación es grave, llama al <strong>123</strong> inmediatamente.</p>
          </div>

          <button class="btn-reset" (click)="reset()">
            <i class="fi fi-rr-refresh"></i> Nueva evaluación
          </button>
        </div>
      }
    </div>
  `,
  styles: [`
    .patient-page { padding: 1rem; max-width: 800px; margin: 0 auto; }
    .page-header { margin-bottom: 1rem;
      h2 { font-size: 1.2rem; color: #333; display: flex; align-items: center; gap: 0.5rem; margin: 0; i { color: #d63031; } }
    }

    .emergency-banner {
      background: linear-gradient(135deg, #d63031, #b71c1c); color: #fff; border-radius: 12px; padding: 1rem; margin-bottom: 1rem;
      display: flex; align-items: center; gap: 0.75rem;
    }
    .emergency-icon { width: 44px; height: 44px; background: rgba(255,255,255,0.2); border-radius: 12px; display: flex; align-items: center; justify-content: center;
      i { font-size: 1.3rem; }
    }
    .emergency-text { flex: 1;
      .emergency-label { display: block; font-size: 0.75rem; opacity: 0.85; }
      .emergency-number { display: block; font-size: 1.8rem; font-weight: 800; color: #fff; text-decoration: none; letter-spacing: 2px; }
    }
    .btn-call { padding: 0.6rem 1rem; background: rgba(255,255,255,0.2); border-radius: 10px; color: #fff; text-decoration: none; font-size: 0.85rem; font-weight: 600; display: flex; align-items: center; gap: 0.4rem;
      &:hover { background: rgba(255,255,255,0.3); }
    }

    .triage-card { background: #fff; border-radius: 12px; padding: 1.25rem; box-shadow: 0 2px 8px rgba(0,0,0,0.06); margin-bottom: 1rem; }
    .triage-header { display: flex; gap: 0.75rem; margin-bottom: 1rem;
      > i { font-size: 1.5rem; color: #00b894; margin-top: 0.25rem; }
      h3 { margin: 0; font-size: 1rem; color: #333; }
      p { margin: 0.25rem 0 0; font-size: 0.85rem; color: #666; }
    }
    .form-group { margin-bottom: 1rem;
      label { display: block; font-size: 0.8rem; font-weight: 600; color: #555; margin-bottom: 0.3rem; }
      textarea, input { width: 100%; padding: 0.75rem; border: 1px solid #ddd; border-radius: 8px; font-size: 0.9rem; box-sizing: border-box;
        &:focus { outline: none; border-color: #00b894; box-shadow: 0 0 0 2px rgba(0,184,148,0.1); }
      }
      textarea { resize: vertical; }
    }
    .alert-error { background: #fff0f0; color: #d63031; padding: 0.75rem; border-radius: 8px; font-size: 0.85rem; margin-bottom: 1rem; }
    .btn-triage {
      width: 100%; padding: 0.85rem; background: linear-gradient(135deg, #00b894, #00796b); color: #fff; border: none; border-radius: 10px;
      font-size: 0.95rem; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 0.5rem;
      &:disabled { opacity: 0.7; }
    }

    .result-section { }
    .severity-card {
      border-radius: 12px; padding: 1.25rem; margin-bottom: 0.75rem; display: flex; align-items: center; gap: 1rem;
    }
    .severity-low { background: #e8f5e9; border: 1px solid #a5d6a7; }
    .severity-medium { background: #fff8e1; border: 1px solid #ffe082; }
    .severity-high { background: #fff3e0; border: 1px solid #ffcc80; }
    .severity-critical { background: #ffebee; border: 1px solid #ef9a9a; }
    .severity-gauge { text-align: center; min-width: 60px;
      .severity-number { font-size: 2.5rem; font-weight: 800; line-height: 1; }
      .severity-scale { font-size: 0.8rem; color: #666; }
    }
    .severity-low .severity-number { color: #1a8a4a; }
    .severity-medium .severity-number { color: #f39c12; }
    .severity-high .severity-number { color: #e17055; }
    .severity-critical .severity-number { color: #d63031; }
    .severity-info {
      h4 { margin: 0; font-size: 1rem; color: #333; }
      p { margin: 0.25rem 0 0; font-size: 0.85rem; color: #555; }
    }

    .rec-card { background: #fff; border-radius: 12px; padding: 1rem; box-shadow: 0 2px 8px rgba(0,0,0,0.06); margin-bottom: 0.75rem;
      h4 { margin: 0 0 0.5rem; font-size: 0.9rem; color: #00796b; display: flex; align-items: center; gap: 0.4rem; }
      p { margin: 0; font-size: 0.9rem; color: #555; line-height: 1.6; }
    }

    .providers-section { background: #fff; border-radius: 12px; padding: 1rem; box-shadow: 0 2px 8px rgba(0,0,0,0.06); margin-bottom: 0.75rem;
      h4 { margin: 0 0 0.75rem; font-size: 0.9rem; color: #333; display: flex; align-items: center; gap: 0.4rem;
        i { color: #d63031; }
      }
    }
    .prov-list { display: flex; flex-direction: column; gap: 0.5rem; }
    .prov-row { display: flex; align-items: center; justify-content: space-between; padding: 0.75rem; border: 1px solid #f0f0f0; border-radius: 8px;
      .prov-info { display: flex; flex-direction: column;
        strong { font-size: 0.9rem; color: #333; }
        span { font-size: 0.8rem; color: #999; }
      }
    }
    .btn-phone { width: 36px; height: 36px; background: #e8f5e9; border-radius: 8px; display: flex; align-items: center; justify-content: center; text-decoration: none;
      i { color: #00b894; }
      &:hover { background: #00b894; i { color: #fff; } }
    }

    .warning-card { background: #fff8e1; border: 1px solid #ffe082; border-radius: 12px; padding: 1rem; margin-bottom: 0.75rem; display: flex; gap: 0.75rem; align-items: flex-start;
      i { font-size: 1.2rem; color: #f39c12; margin-top: 0.1rem; }
      p { margin: 0; font-size: 0.85rem; color: #555; line-height: 1.5; }
    }
    .btn-reset { width: 100%; padding: 0.75rem; border: 1px solid #ddd; border-radius: 10px; background: #fff; color: #555; font-size: 0.9rem; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 0.5rem;
      &:hover { border-color: #00b894; color: #00b894; }
    }
  `],
})
export class PatientEmergencyComponent {
  symptoms = '';
  city = '';
  loading = signal(false);
  result = signal<any>(null);
  formError = signal<string | null>(null);

  constructor(private api: PatientApiService) {}

  runTriage(): void {
    this.formError.set(null);
    if (!this.symptoms.trim()) {
      this.formError.set('Describe tus síntomas para evaluar.');
      return;
    }
    this.loading.set(true);
    this.result.set(null);

    const data: any = { symptoms: this.symptoms.trim() };
    if (this.city.trim()) data.city = this.city.trim();

    this.api.emergencyTriage(data).subscribe({
      next: (r: any) => {
        this.result.set(r.data ?? r);
        this.loading.set(false);
      },
      error: (err: any) => {
        this.loading.set(false);
        this.formError.set(err.error?.message || 'Error al evaluar. Intenta de nuevo.');
      },
    });
  }

  severityClass(): string {
    const s = this.result()?.triage?.severity ?? 0;
    if (s <= 3) return 'severity-card severity-low';
    if (s <= 5) return 'severity-card severity-medium';
    if (s <= 7) return 'severity-card severity-high';
    return 'severity-card severity-critical';
  }

  reset(): void {
    this.symptoms = '';
    this.city = '';
    this.result.set(null);
    this.formError.set(null);
  }
}
