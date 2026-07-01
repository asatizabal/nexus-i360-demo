import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { PatientApiService } from '../../../core/services/patient-api.service';

interface PatientNavItem {
  label: string;
  icon: string;
  route: string;
  badge?: number;
}

@Component({
  selector: 'app-patient-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="patient-app" [class.nav-open]="navOpen()">
      <!-- Top bar -->
      <header class="top-bar">
        <div class="top-left">
          <button class="menu-toggle" (click)="toggleNav()">
            <i class="fi fi-rr-menu-burger"></i>
          </button>
          <span class="brand"><i class="fi fi-rr-heart-rate"></i> Mi Salud</span>
        </div>
        <div class="top-right">
          <span class="user-name">{{ auth.currentUser()?.name }}</span>
          <button class="btn-logout" (click)="logout()">
            <i class="fi fi-rr-sign-out-alt"></i>
          </button>
        </div>
      </header>

      <!-- Main content -->
      <main class="main-content">
        <router-outlet />
      </main>

      <!-- Bottom navigation (mobile-first) -->
      <nav class="bottom-nav">
        @for (item of navItems; track item.route) {
          <a [routerLink]="item.route" routerLinkActive="active" class="nav-item">
            <i class="{{ item.icon }}"></i>
            <span>{{ item.label }}</span>
            @if (item.badge && item.badge > 0) {
              <span class="badge">{{ item.badge }}</span>
            }
          </a>
        }
      </nav>

      <!-- Side menu (tablet/desktop) -->
      <aside class="side-menu" [class.open]="navOpen()">
        <div class="side-header">
          <div class="patient-avatar">
            <i class="fi fi-rr-user"></i>
          </div>
          <h3>{{ auth.currentUser()?.name }}</h3>
          <p class="regime-badge">Nueva EPS</p>
        </div>
        <nav class="side-nav">
          @for (item of allNavItems; track item.route) {
            <a [routerLink]="item.route" routerLinkActive="active" class="side-nav-item" (click)="navOpen.set(false)">
              <i class="{{ item.icon }}"></i>
              <span>{{ item.label }}</span>
              @if (item.badge && item.badge > 0) {
                <span class="badge">{{ item.badge }}</span>
              }
            </a>
          }
        </nav>
        <div class="side-footer">
          <button (click)="logout()" class="btn-side-logout">
            <i class="fi fi-rr-sign-out-alt"></i> Cerrar sesión
          </button>
        </div>
      </aside>
      @if (navOpen()) {
        <div class="overlay" (click)="navOpen.set(false)"></div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }
    .patient-app { min-height: 100vh; background: #f5f7fa; }

    /* ── Top bar ── */
    .top-bar {
      position: fixed; top: 0; left: 0; right: 0; z-index: 100;
      height: 56px; background: #fff; border-bottom: 1px solid #e8e8e8;
      display: flex; align-items: center; justify-content: space-between; padding: 0 1rem;
    }
    .top-left { display: flex; align-items: center; gap: 0.75rem; }
    .menu-toggle { background: none; border: none; font-size: 1.25rem; color: #333; cursor: pointer; padding: 0.25rem; }
    .brand { font-weight: 700; font-size: 1.1rem; color: #00796b; display: flex; align-items: center; gap: 0.5rem; }
    .top-right { display: flex; align-items: center; gap: 0.75rem; }
    .user-name { font-size: 0.85rem; color: #666; display: none; }
    .btn-logout { background: none; border: none; color: #999; cursor: pointer; font-size: 1.1rem; &:hover { color: #d63031; } }

    /* ── Main ── */
    .main-content { padding: 56px 0 72px 0; min-height: 100vh; }

    /* ── Bottom nav ── */
    .bottom-nav {
      position: fixed; bottom: 0; left: 0; right: 0; z-index: 100;
      height: 64px; background: #fff; border-top: 1px solid #e8e8e8;
      display: flex; justify-content: space-around; align-items: center;
    }
    .nav-item {
      display: flex; flex-direction: column; align-items: center; gap: 2px;
      text-decoration: none; color: #999; font-size: 0.7rem; position: relative; padding: 0.25rem;
      i { font-size: 1.2rem; }
      &.active { color: #00b894; font-weight: 600; }
    }
    .badge {
      position: absolute; top: -4px; right: -8px; background: #d63031; color: #fff;
      font-size: 0.6rem; font-weight: 700; border-radius: 10px; padding: 1px 5px; min-width: 16px; text-align: center;
    }

    /* ── Side menu ── */
    .side-menu {
      position: fixed; top: 0; left: -280px; z-index: 200;
      width: 280px; height: 100vh; background: #fff; box-shadow: 4px 0 20px rgba(0,0,0,0.1);
      transition: left 0.3s ease; display: flex; flex-direction: column;
      &.open { left: 0; }
    }
    .side-header { padding: 2rem 1.5rem 1rem; text-align: center; border-bottom: 1px solid #f0f0f0;
      h3 { margin: 0.5rem 0 0.25rem; font-size: 1rem; color: #333; }
    }
    .patient-avatar {
      width: 56px; height: 56px; border-radius: 50%; background: linear-gradient(135deg, #00b894, #00796b);
      display: inline-flex; align-items: center; justify-content: center;
      i { font-size: 1.5rem; color: #fff; }
    }
    .regime-badge { background: #e0f2f1; color: #00796b; font-size: 0.75rem; padding: 2px 10px; border-radius: 12px; display: inline-block; margin: 0; }
    .side-nav { flex: 1; padding: 1rem 0; overflow-y: auto; }
    .side-nav-item {
      display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 1.5rem;
      text-decoration: none; color: #555; font-size: 0.9rem; transition: all 0.2s; position: relative;
      i { font-size: 1.1rem; width: 24px; text-align: center; }
      &.active { color: #00b894; background: #f0fdf4; font-weight: 600; border-right: 3px solid #00b894; }
      &:hover { background: #f8f9fa; }
      .badge { position: static; margin-left: auto; }
    }
    .side-footer { padding: 1rem 1.5rem; border-top: 1px solid #f0f0f0; }
    .btn-side-logout {
      width: 100%; padding: 0.6rem; border: 1px solid #ddd; border-radius: 8px; background: #fff;
      color: #666; cursor: pointer; font-size: 0.85rem; display: flex; align-items: center; justify-content: center; gap: 0.5rem;
      &:hover { border-color: #d63031; color: #d63031; }
    }
    .overlay { position: fixed; inset: 0; z-index: 150; background: rgba(0,0,0,0.4); }

    /* ── Desktop ── */
    @media (min-width: 768px) {
      .user-name { display: block; }
      .main-content { padding-bottom: 0; padding-left: 0; }
    }
    @media (min-width: 1024px) {
      .bottom-nav { display: none; }
      .side-menu { left: 0 !important; }
      .overlay { display: none !important; }
      .main-content { padding-left: 280px; padding-bottom: 1rem; }
      .menu-toggle { display: none; }
    }
  `],
})
export class PatientLayoutComponent implements OnInit {
  navOpen = signal(false);
  unreadAlerts = signal(0);

  navItems: PatientNavItem[] = [
    { label: 'Inicio', icon: 'fi fi-rr-home', route: '/patient/dashboard' },
    { label: 'Servicios', icon: 'fi fi-rr-search-alt', route: '/patient/services' },
    { label: 'Wallet', icon: 'fi fi-rr-wallet', route: '/patient/wallet' },
    { label: 'Chat', icon: 'fi fi-rr-comment-alt', route: '/patient/chat' },
    { label: 'Alertas', icon: 'fi fi-rr-bell', route: '/patient/alerts', badge: 0 },
  ];

  allNavItems: PatientNavItem[] = [
    { label: 'Mi Salud', icon: 'fi fi-rr-heart-rate', route: '/patient/dashboard' },
    { label: 'Mis Autorizaciones', icon: 'fi fi-rr-checkbox', route: '/patient/authorizations' },
    { label: 'Mis Citas', icon: 'fi fi-rr-calendar', route: '/patient/appointments' },
    { label: 'Medicamentos', icon: 'fi fi-rr-capsules', route: '/patient/medications' },
    { label: 'Buscar Servicios', icon: 'fi fi-rr-search-alt', route: '/patient/services' },
    { label: 'Emergencias IA', icon: 'fi fi-rr-ambulance', route: '/patient/emergency' },
    { label: 'Mi Gestor de Caso', icon: 'fi fi-rr-comment-alt', route: '/patient/chat' },
    { label: 'Wallet de Salud', icon: 'fi fi-rr-wallet', route: '/patient/wallet' },
    { label: 'Mis PQRD', icon: 'fi fi-rr-envelope', route: '/patient/pqrds' },
    { label: 'Alertas Clínicas', icon: 'fi fi-rr-bell', route: '/patient/alerts', badge: 0 },
  ];

  constructor(
    public auth: AuthService,
    private patientApi: PatientApiService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadUnreadAlerts();
  }

  toggleNav(): void {
    this.navOpen.update((v) => !v);
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/patient/login']);
  }

  private loadUnreadAlerts(): void {
    this.patientApi.getUnreadAlertCount().subscribe({
      next: (res: any) => {
        const count = (res.data ?? res)?.count ?? 0;
        this.unreadAlerts.set(count);
        const alertNav = this.navItems.find((i) => i.route.includes('alerts'));
        if (alertNav) alertNav.badge = count;
        const alertSide = this.allNavItems.find((i) => i.route.includes('alerts'));
        if (alertSide) alertSide.badge = count;
      },
      error: () => {},
    });
  }
}
