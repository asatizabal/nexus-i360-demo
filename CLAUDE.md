# NEXUS I360 v2 — Nueva EPS

## Descripción
Plataforma AI-Native de intervención forzosa para Nueva EPS (12M+ afiliados). MVP con Laravel 12 API + Angular 20 SPA + HelppiuPay.

## Stack
- **Backend**: Laravel 12 (PHP 8.2) — `/backend/`
- **Frontend**: Angular 20 (TypeScript) — `/frontend/`
- **Pagos**: HelppiuPay API v1 (Pay-in + Pay-out Bre-B)
- **DB**: SQLite (dev) / PostgreSQL (prod)
- **Auth**: Laravel Sanctum (tokens) + Spatie Permission (RBAC)
- **Deploy**: AWS us-east-2

## Comandos
```bash
# Backend
cd backend && php artisan serve              # http://localhost:8000
php artisan migrate:fresh --seed             # Reset DB con datos iniciales
php artisan test                             # Tests

# Frontend
cd frontend && ng serve                      # http://localhost:4200
ng build                                     # Build prod
```

## Credenciales de acceso (dev)
- **Admin**: admin@nexusi360.com / Nexus2026!
- **Rol**: Interventor (acceso completo)

## Roles del sistema
| Rol               | Permisos clave                                    |
|-------------------|---------------------------------------------------|
| Interventor       | Acceso total                                      |
| PMO               | CRUD completo excepto eliminación de usuarios     |
| Director Regional | Lectura + gestión de prestadores de su regional   |
| Gestor de Caso    | Transacciones + prestadores (lectura)             |
| Auditor           | Lectura completa + reportes + wallet              |
| Analista          | Lectura + reportes                                |
| IPS               | Solo ver sus payouts                              |

## API Endpoints principales
```
POST   /api/auth/login          # Login → token
GET    /api/auth/me             # User actual
POST   /api/auth/logout         # Cerrar sesión
GET    /api/dashboard           # Dashboard ejecutivo
CRUD   /api/users               # Gestión usuarios
CRUD   /api/providers           # Gestión prestadores (IPS)
GET/POST /api/transactions      # Pay-in (copagos/medicamentos)
GET/POST /api/payouts           # Pay-out (dispersión IPS)
GET    /api/wallet/balance      # Balance HelppiuPay
POST   /api/webhooks/helppiu    # Webhook HelppiuPay (HMAC)
```

## Estructura del proyecto
```
nexus_nuevaeps/
├── backend/                 # Laravel 12 API
│   ├── app/
│   │   ├── Http/Controllers/Api/   # AuthController, DashboardController, etc.
│   │   ├── Models/                 # User, Regional, Provider, Transaction, Payout
│   │   └── Services/              # HelppiuPayService
│   ├── config/helppiu.php         # Config HelppiuPay
│   ├── database/
│   │   ├── migrations/            # 9 migraciones
│   │   └── seeders/               # Roles, Regionales, Admin
│   └── routes/api.php             # 23 rutas API
├── frontend/                # Angular 20 SPA
│   └── src/app/
│       ├── core/
│       │   ├── guards/            # authGuard
│       │   ├── interceptors/      # authInterceptor (Bearer token + 401)
│       │   └── services/          # AuthService, DashboardService, etc.
│       └── pages/
│           ├── login/             # Login con branding NEXUS
│           └── dashboard/         # Dashboard ejecutivo
├── .env                     # Credenciales (NO subir a git)
├── .gitignore
└── CLAUDE.md                # Este archivo
```
