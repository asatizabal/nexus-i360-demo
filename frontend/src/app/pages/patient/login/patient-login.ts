import { Component, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { PatientApiService } from '../../../core/services/patient-api.service';

@Component({
  selector: 'app-patient-login',
  standalone: true,
  imports: [FormsModule, CommonModule],
  template: `
    <div class="login-container">
      <div class="login-card">
        <div class="login-header">
          <div class="logo-circle">
            <i class="fi fi-rr-heart-rate"></i>
          </div>
          <h1>Portal del Paciente</h1>
          <p>NEXUS I360 — Nueva EPS</p>
        </div>

        <form (ngSubmit)="onSubmit()" class="login-form">
          @if (error()) {
            <div class="alert alert-error">{{ error() }}</div>
          }

          <div class="form-group">
            <label for="email">Correo electrónico</label>
            <input id="email" type="email" [(ngModel)]="email" name="email"
              placeholder="tu@correo.com" required autocomplete="email" />
          </div>

          <div class="form-group">
            <label for="password">Contraseña</label>
            <input id="password" type="password" [(ngModel)]="password" name="password"
              placeholder="••••••••" required autocomplete="current-password" />
          </div>

          <button type="submit" [disabled]="loading() || !email || !password" class="btn-primary">
            @if (loading()) {
              Ingresando...
            } @else {
              <i class="fi fi-rr-sign-in-alt"></i> Ingresar
            }
          </button>
        </form>

        <div class="login-footer">
          <p>¿No tienes cuenta? <a (click)="goRegister()" class="link">Regístrate aquí</a></p>
          <p class="back-link"><a (click)="goAdminLogin()" class="link-subtle">Acceso administrativo</a></p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #00b894 0%, #00796b 100%);
      padding: 1rem;
    }
    .login-card {
      background: #fff;
      border-radius: 16px;
      padding: 2.5rem;
      width: 100%;
      max-width: 420px;
      box-shadow: 0 20px 60px rgba(0,0,0,0.3);
    }
    .login-header {
      text-align: center;
      margin-bottom: 2rem;
      h1 { font-size: 1.5rem; color: #333; margin: 0.5rem 0 0.25rem; }
      p { color: #666; font-size: 0.875rem; margin: 0; }
    }
    .logo-circle {
      width: 64px; height: 64px; border-radius: 50%;
      background: linear-gradient(135deg, #00b894, #00796b);
      display: inline-flex; align-items: center; justify-content: center;
      i { font-size: 1.75rem; color: #fff; }
    }
    .login-form { display: flex; flex-direction: column; gap: 1.25rem; }
    .form-group {
      display: flex; flex-direction: column; gap: 0.375rem;
      label { font-size: 0.875rem; font-weight: 500; color: #333; }
      input {
        padding: 0.75rem 1rem; border: 1px solid #ddd; border-radius: 8px;
        font-size: 0.95rem; transition: border-color 0.2s;
        &:focus { outline: none; border-color: #00b894; box-shadow: 0 0 0 3px rgba(0,184,148,0.15); }
      }
    }
    .btn-primary {
      padding: 0.75rem; background: #00b894; color: #fff; border: none; border-radius: 8px;
      font-size: 1rem; font-weight: 600; cursor: pointer; transition: background 0.2s;
      display: flex; align-items: center; justify-content: center; gap: 0.5rem;
      &:hover:not(:disabled) { background: #00a583; }
      &:disabled { opacity: 0.6; cursor: not-allowed; }
    }
    .alert-error { background: #fff0f0; color: #d63031; border: 1px solid #ffd0d0; padding: 0.75rem; border-radius: 8px; font-size: 0.875rem; }
    .login-footer {
      text-align: center; margin-top: 1.5rem; font-size: 0.875rem; color: #666;
      p { margin: 0.5rem 0; }
    }
    .link { color: #00b894; font-weight: 600; cursor: pointer; text-decoration: none; &:hover { text-decoration: underline; } }
    .link-subtle { color: #999; cursor: pointer; font-size: 0.8rem; &:hover { color: #666; } }
  `],
})
export class PatientLoginComponent {
  email = '';
  password = '';
  error = signal<string | null>(null);
  loading = signal(false);

  constructor(
    private auth: AuthService,
    private patientApi: PatientApiService,
    private router: Router
  ) {
    if (auth.isAuthenticated() && auth.hasRole('Paciente')) {
      router.navigate(['/patient/dashboard']);
    }
  }

  onSubmit(): void {
    this.loading.set(true);
    this.error.set(null);

    this.patientApi.login({ email: this.email, password: this.password }).subscribe({
      next: (res: any) => {
        const data = res.data ?? res;
        localStorage.setItem('nexus_token', data.token);
        localStorage.setItem('nexus_user', JSON.stringify(data.user));
        this.auth.currentUser.set(data.user);
        this.router.navigate(['/patient/dashboard']);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.error?.message || err.error?.errors?.email?.[0] || 'Credenciales incorrectas');
      },
    });
  }

  goRegister(): void { this.router.navigate(['/patient/register']); }
  goAdminLogin(): void { this.router.navigate(['/login']); }
}
