<div align="center">
  <img src="logo.png" alt="NEXUS I360" width="120" />

  # NEXUS I360 — Plataforma AI-Native para EPS

  **Laravel 12 API + Angular 21 SPA + IA (OpenAI) + Pagos (HelppiuPay)**

  Proyecto de referencia / herramienta de aprendizaje para construir una
  plataforma de salud multi-rol con backend API-only y frontend SPA.

  ![PHP](https://img.shields.io/badge/PHP-8.2-777BB4?logo=php&logoColor=white)
  ![Laravel](https://img.shields.io/badge/Laravel-12-FF2D20?logo=laravel&logoColor=white)
  ![Angular](https://img.shields.io/badge/Angular-21-DD0031?logo=angular&logoColor=white)
  ![License](https://img.shields.io/badge/license-MIT-green)
</div>

---

## ✨ ¿Qué es esto?

NEXUS I360 es un **MVP de gestión para una EPS** (Entidad Promotora de Salud)
construido con una arquitectura moderna **API-first**:

- **Backend** Laravel 12 expone una API REST versionada (`/api/v1`) — sin vistas Blade.
- **Frontend** Angular 21 (standalone components) consume esa API como SPA.
- **Autenticación** con Laravel Sanctum (tokens Bearer) y **RBAC** con Spatie Permission (7 roles).
- **IA** integrada (OpenAI) para triage de emergencias, explicación de autorizaciones y un gestor de caso conversacional en el **Portal del Paciente**.
- **Pagos** vía HelppiuPay (Pay-in de copagos/medicamentos + Pay-out/dispersión a IPS con Bre-B).

> ⚠️ **Nota:** Todos los datos incluidos son **sintéticos/de ejemplo** generados por seeders.
> No contiene información real de pacientes ni credenciales de producción.

---

## 🧱 Stack

| Capa        | Tecnología                                             |
|-------------|--------------------------------------------------------|
| Backend     | Laravel 12 · PHP 8.2 · Sanctum · Spatie Permission     |
| Frontend    | Angular 21 · TypeScript · RxJS (SPA standalone)        |
| Base de datos | SQLite (dev, zero-config) · PostgreSQL/MySQL (prod)  |
| IA          | OpenAI API (opcional — degrada con elegancia sin key)  |
| Pagos       | HelppiuPay API v1 (opcional — modo sandbox)            |

---

## 🚀 Puesta en marcha (local)

### Requisitos
- **PHP** 8.2+ con extensiones `mbstring`, `xml`, `curl`, `sqlite3`, `bcmath`
- **Composer** 2.x
- **Node.js** 22+ y **npm** 10+

### 1) Clonar
```bash
git clone https://github.com/asatizabal/<NOMBRE-DEL-REPO>.git
cd <NOMBRE-DEL-REPO>
```

### 2) Backend (Laravel API → http://localhost:8000)
```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate

# Crea la base SQLite (por defecto) y llena datos de ejemplo
touch database/database.sqlite
php artisan migrate:fresh --seed

php artisan serve            # API en http://localhost:8000
```

### 3) Frontend (Angular SPA → http://localhost:4200)
```bash
cd frontend
npm install
npm start                    # ng serve en http://localhost:4200
```

Abre **http://localhost:4200** y entra con las credenciales de demo 👇

---

## 🔑 Credenciales de demo (seed local)

| Rol   | Email                   | Password     |
|-------|-------------------------|--------------|
| Admin (Interventor) | `admin@nexusi360.com` | `Nexus2026!` |

> Son datos sembrados localmente por `AdminUserSeeder`. Cámbialos antes de cualquier despliegue real.

---

## 👥 Roles del sistema (RBAC)

| Rol               | Permisos clave                                    |
|-------------------|---------------------------------------------------|
| Interventor       | Acceso total                                      |
| PMO               | CRUD completo excepto eliminación de usuarios     |
| Director Regional | Lectura + gestión de prestadores de su regional   |
| Gestor de Caso    | Transacciones + prestadores (lectura)             |
| Auditor           | Lectura completa + reportes + wallet              |
| Analista          | Lectura + reportes                                |
| IPS               | Solo ver sus payouts                              |

---

## 📡 API (resumen)

Base: `http://localhost:8000/api/v1` · Auth: `Authorization: Bearer <token>`

```
POST   /auth/login                 # Login → token
GET    /auth/me                    # Usuario actual
POST   /auth/logout                # Cerrar sesión
GET    /dashboard                  # Dashboard ejecutivo
GET    /kpis                       # KPIs
CRUD   /users                      # Usuarios
CRUD   /providers                  # Prestadores (IPS)
CRUD   /affiliates                 # Afiliados
CRUD   /authorizations             # Autorizaciones
CRUD   /transactions               # Pay-in (copagos / medicamentos)
CRUD   /payouts                    # Pay-out (dispersión IPS)
GET    /wallet/balance             # Balance HelppiuPay
POST   /webhooks/helppiu           # Webhook HelppiuPay (HMAC)

# Portal del Paciente (con IA)
GET    /me · /dashboard
CRUD   /appointments               # Citas
GET    /medications                # Medicamentos
POST   /emergency/triage           # Triage de emergencias (IA)
POST   /chat/ai                    # Gestor de caso conversacional (IA)
```

Health check: `GET /api/health`

---

## ⚙️ Configuración (.env)

Todo se configura en `backend/.env` (copiado de `.env.example`). Claves relevantes:

| Variable            | Para qué                                              |
|---------------------|------------------------------------------------------|
| `OPENAI_API_KEY`    | Habilita las funciones de IA (opcional)              |
| `OPENAI_MODEL`      | Modelo por defecto (`gpt-4o-mini`)                   |
| `HELPPIU_*`         | Credenciales sandbox de pagos (opcionales)           |
| `DB_CONNECTION`     | `sqlite` (dev) o `pgsql`/`mysql` (prod)              |
| `FRONTEND_URL`      | URL del SPA para CORS/Sanctum                         |

> Las funciones de IA y pagos **degradan con elegancia** si dejas las claves en blanco:
> puedes explorar toda la app sin ninguna credencial externa.

---

## 📁 Estructura

```
.
├── backend/                 # Laravel 12 API-only
│   ├── app/Http/Controllers/Api/
│   ├── app/Models/
│   ├── app/Services/        # HelppiuPayService, servicios de IA
│   ├── config/              # helppiu.php, openai.php, services.php
│   ├── database/
│   │   ├── migrations/
│   │   └── seeders/         # Roles, Regionales, Admin, datos demo
│   └── routes/
│       ├── api.php          # health + carga de v1
│       └── api/v1.php       # ~66 rutas de la API
├── frontend/                # Angular 21 SPA
│   └── src/app/
│       ├── core/            # guards, interceptors, services
│       └── pages/           # login, dashboard, patient portal, etc.
├── colorlogo.md             # Guía de color del branding
└── CLAUDE.md                # Notas para Claude Code
```

---

## 🧪 Tests

```bash
cd backend && php artisan test      # Backend (PHPUnit)
cd frontend && npm test             # Frontend (Karma/Jasmine)
```

---

## 🤝 Cómo contribuir

1. Haz un fork y crea una rama: `git checkout -b feature/mi-mejora`
2. Sigue el estilo del código existente.
3. Asegúrate de que los tests pasen.
4. Abre un Pull Request describiendo el cambio.

**Nunca** subas tu `.env`, claves de API ni credenciales de infraestructura.

---

## 📄 Licencia

[MIT](LICENSE) — libre para usar, aprender y adaptar.

---

<div align="center">
  Construido como referencia de arquitectura <strong>AI-Native · API-first</strong>.
</div>
