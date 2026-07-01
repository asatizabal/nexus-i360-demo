import { Component, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { PatientApiService } from '../../../core/services/patient-api.service';

@Component({
  selector: 'app-patient-register',
  standalone: true,
  imports: [FormsModule, CommonModule],
  template: `
    <div class="register-container">
      <div class="register-card">
        <div class="register-header">
          <div class="logo-circle">
            <i class="fi fi-rr-user-add"></i>
          </div>
          <h1>Crear Cuenta</h1>
          <p>Verifica tu afiliación a Nueva EPS</p>
        </div>

        <form (ngSubmit)="onSubmit()" class="register-form">
          @if (error()) {
            <div class="alert alert-error">{{ error() }}</div>
          }
          @if (successMsg()) {
            <div class="alert alert-success">{{ successMsg() }}</div>
          }

          <div class="form-row">
            <div class="form-group">
              <label>Tipo documento</label>
              <select [(ngModel)]="form.document_type" name="document_type" required>
                <option value="CC">Cédula de Ciudadanía</option>
                <option value="TI">Tarjeta de Identidad</option>
                <option value="CE">Cédula de Extranjería</option>
                <option value="PA">Pasaporte</option>
                <option value="RC">Registro Civil</option>
              </select>
            </div>
            <div class="form-group">
              <label>Número documento</label>
              <input type="text" [(ngModel)]="form.document_number" name="document_number"
                placeholder="1234567890" required />
            </div>
          </div>

          <div class="form-group">
            <label>Correo electrónico</label>
            <input type="email" [(ngModel)]="form.email" name="email"
              placeholder="tu@correo.com" required />
          </div>

          <div class="form-group">
            <label>Contraseña</label>
            <input type="password" [(ngModel)]="form.password" name="password"
              placeholder="Mínimo 8 caracteres" required />
          </div>

          <div class="form-group">
            <label>Confirmar contraseña</label>
            <input type="password" [(ngModel)]="form.password_confirmation" name="password_confirmation"
              placeholder="Repite tu contraseña" required />
          </div>

          <button type="submit" [disabled]="loading() || !isValid()" class="btn-primary">
            @if (loading()) { Registrando... } @else { <i class="fi fi-rr-check"></i> Registrarme }
          </button>
        </form>

        <div class="register-footer">
          <p>¿Ya tienes cuenta? <a (click)="goLogin()" class="link">Inicia sesión</a></p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .register-container {
      min-height: 100vh; display: flex; align-items: center; justify-content: center;
      background: linear-gradient(135deg, #00b894 0%, #00796b 100%); padding: 1rem;
    }
    .register-card {
      background: #fff; border-radius: 16px; padding: 2.5rem; width: 100%; max-width: 480px;
      box-shadow: 0 20px 60px rgba(0,0,0,0.3);
    }
    .register-header {
      text-align: center; margin-bottom: 1.5rem;
      h1 { font-size: 1.5rem; color: #333; margin: 0.5rem 0 0.25rem; }
      p { color: #666; font-size: 0.875rem; margin: 0; }
    }
    .logo-circle {
      width: 64px; height: 64px; border-radius: 50%;
      background: linear-gradient(135deg, #00b894, #00796b);
      display: inline-flex; align-items: center; justify-content: center;
      i { font-size: 1.75rem; color: #fff; }
    }
    .register-form { display: flex; flex-direction: column; gap: 1rem; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
    .form-group {
      display: flex; flex-direction: column; gap: 0.375rem;
      label { font-size: 0.875rem; font-weight: 500; color: #333; }
      input, select {
        padding: 0.75rem 1rem; border: 1px solid #ddd; border-radius: 8px;
        font-size: 0.95rem; transition: border-color 0.2s; background: #fff;
        &:focus { outline: none; border-color: #00b894; box-shadow: 0 0 0 3px rgba(0,184,148,0.15); }
      }
    }
    .btn-primary {
      padding: 0.75rem; background: #00b894; color: #fff; border: none; border-radius: 8px;
      font-size: 1rem; font-weight: 600; cursor: pointer; transition: background 0.2s;
      display: flex; align-items: center; justify-content: center; gap: 0.5rem; margin-top: 0.5rem;
      &:hover:not(:disabled) { background: #00a583; }
      &:disabled { opacity: 0.6; cursor: not-allowed; }
    }
    .alert-error { background: #fff0f0; color: #d63031; border: 1px solid #ffd0d0; padding: 0.75rem; border-radius: 8px; font-size: 0.875rem; }
    .alert-success { background: #f0fff4; color: #00b894; border: 1px solid #b2dfdb; padding: 0.75rem; border-radius: 8px; font-size: 0.875rem; }
    .register-footer { text-align: center; margin-top: 1.5rem; font-size: 0.875rem; color: #666; }
    .link { color: #00b894; font-weight: 600; cursor: pointer; &:hover { text-decoration: underline; } }
    @media (max-width: 480px) { .form-row { grid-template-columns: 1fr; } .register-card { padding: 1.5rem; } }
  `],
})
export class PatientRegisterComponent {
  form = {
    document_type: 'CC',
    document_number: '',
    email: '',
    password: '',
    password_confirmation: '',
  };
  error = signal<string | null>(null);
  successMsg = signal<string | null>(null);
  loading = signal(false);

  constructor(
    private auth: AuthService,
    private patientApi: PatientApiService,
    private router: Router
  ) {}

  isValid(): boolean {
    return !!this.form.document_number && !!this.form.email &&
      this.form.password.length >= 8 && this.form.password === this.form.password_confirmation;
  }

  onSubmit(): void {
    this.loading.set(true);
    this.error.set(null);
    this.successMsg.set(null);

    this.patientApi.register(this.form).subscribe({
      next: (res: any) => {
        const data = res.data ?? res;
        localStorage.setItem('nexus_token', data.token);
        localStorage.setItem('nexus_user', JSON.stringify(data.user));
        this.auth.currentUser.set(data.user);
        this.router.navigate(['/patient/dashboard']);
      },
      error: (err) => {
        this.loading.set(false);
        const errors = err.error?.errors;
        if (errors) {
          this.error.set(Object.values(errors).flat().join(' '));
        } else {
          this.error.set(err.error?.message || 'Error en el registro');
        }
      },
    });
  }

  goLogin(): void { this.router.navigate(['/patient/login']); }
}
