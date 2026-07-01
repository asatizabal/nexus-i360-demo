import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { patientGuard } from './core/guards/patient.guard';
import { LayoutComponent } from './layout/layout/layout';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login').then((m) => m.LoginComponent),
  },
  // Portal Paciente — routes públicas
  {
    path: 'patient/login',
    loadComponent: () => import('./pages/patient/login/patient-login').then((m) => m.PatientLoginComponent),
  },
  {
    path: 'patient/register',
    loadComponent: () => import('./pages/patient/register/patient-register').then((m) => m.PatientRegisterComponent),
  },
  // Portal Paciente — routes protegidas
  {
    path: 'patient',
    loadComponent: () => import('./pages/patient/layout/patient-layout').then((m) => m.PatientLayoutComponent),
    canActivate: [patientGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./pages/patient/dashboard/patient-dashboard').then((m) => m.PatientDashboardComponent),
      },
      {
        path: 'authorizations',
        loadComponent: () => import('./pages/patient/authorizations/patient-authorizations').then((m) => m.PatientAuthorizationsComponent),
      },
      {
        path: 'appointments',
        loadComponent: () => import('./pages/patient/appointments/patient-appointments').then((m) => m.PatientAppointmentsComponent),
      },
      {
        path: 'medications',
        loadComponent: () => import('./pages/patient/medications/patient-medications').then((m) => m.PatientMedicationsComponent),
      },
      {
        path: 'services',
        loadComponent: () => import('./pages/patient/services/patient-services').then((m) => m.PatientServicesComponent),
      },
      {
        path: 'emergency',
        loadComponent: () => import('./pages/patient/emergency/patient-emergency').then((m) => m.PatientEmergencyComponent),
      },
      {
        path: 'chat',
        loadComponent: () => import('./pages/patient/chat/patient-chat').then((m) => m.PatientChatComponent),
      },
      {
        path: 'pqrds',
        loadComponent: () => import('./pages/patient/pqrds/patient-pqrds').then((m) => m.PatientPqrdsComponent),
      },
      {
        path: 'wallet',
        loadComponent: () => import('./pages/patient/wallet/patient-wallet').then((m) => m.PatientWalletComponent),
      },
      {
        path: 'alerts',
        loadComponent: () => import('./pages/patient/alerts/patient-alerts').then((m) => m.PatientAlertsComponent),
      },
    ],
  },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.DashboardComponent),
      },
      {
        path: 'kpis',
        loadComponent: () => import('./pages/kpis/kpis').then((m) => m.KpisComponent),
      },
      {
        path: 'users',
        loadComponent: () => import('./pages/users/users').then((m) => m.UsersComponent),
      },
      {
        path: 'providers',
        loadComponent: () => import('./pages/providers/providers').then((m) => m.ProvidersComponent),
      },
      {
        path: 'affiliates',
        loadComponent: () => import('./pages/affiliates/affiliates').then((m) => m.AffiliatesComponent),
      },
      {
        path: 'regionals',
        loadComponent: () => import('./pages/regionals/regionals').then((m) => m.RegionalsComponent),
      },
      {
        path: 'transactions',
        loadComponent: () => import('./pages/transactions/transactions').then((m) => m.TransactionsComponent),
      },
      {
        path: 'payouts',
        loadComponent: () => import('./pages/payouts/payouts').then((m) => m.PayoutsComponent),
      },
      {
        path: 'authorizations',
        loadComponent: () => import('./pages/authorizations/authorizations').then((m) => m.AuthorizationsComponent),
      },
      {
        path: 'dispensations',
        loadComponent: () => import('./pages/dispensations/dispensations').then((m) => m.DispensationsComponent),
      },
      {
        path: 'pqrds',
        loadComponent: () => import('./pages/pqrds/pqrds').then((m) => m.PqrdsComponent),
      },
      {
        path: 'appointments',
        loadComponent: () => import('./pages/appointments/appointments').then((m) => m.AppointmentsComponent),
      },
      {
        path: 'cases',
        loadComponent: () => import('./pages/cases/cases').then((m) => m.CasesComponent),
      },
      {
        path: 'audit',
        loadComponent: () => import('./pages/audit/audit').then((m) => m.AuditComponent),
      },
      {
        path: 'wallet',
        loadComponent: () => import('./pages/wallet/wallet').then((m) => m.WalletComponent),
      },
      {
        path: 'reports',
        loadComponent: () => import('./pages/reports/reports').then((m) => m.ReportsComponent),
      },
      // Portal Prestador (PS)
      {
        path: 'ps-dashboard',
        loadComponent: () => import('./pages/ps-dashboard/ps-dashboard').then((m) => m.PsDashboardComponent),
      },
      {
        path: 'ps-cartera',
        loadComponent: () => import('./pages/ps-cartera/ps-cartera').then((m) => m.PsCarteraComponent),
      },
      {
        path: 'ps-pagos',
        loadComponent: () => import('./pages/ps-pagos/ps-pagos').then((m) => m.PsPagosComponent),
      },
      {
        path: 'ps-conciliaciones',
        loadComponent: () => import('./pages/ps-conciliaciones/ps-conciliaciones').then((m) => m.PsConciliacionesComponent),
      },
      // Admin: Pagos a prestadores
      {
        path: 'provider-payments',
        loadComponent: () => import('./pages/provider-payments/provider-payments').then((m) => m.ProviderPaymentsComponent),
      },
    ],
  },
  { path: '**', redirectTo: 'login' },
];
