# Plan: Portal del Paciente IA — NEXUS I360

## TL;DR
Crear un Portal del Paciente omnicanal (web + mobile-first) con IA integrada (OpenAI GPT-4 Turbo) y tiempo real (Laravel Reverb). Se agrega el rol "Paciente" al sistema existente, auto-registro validando contra la tabla `affiliates`, y se implementa en **Fase 1 (5 módulos core)** y luego Fase 2 (4 avanzados).

---

## FASE 1 — Pasos de Implementación

### Paso 1: Rol, Permisos y Auth Paciente *(bloquea todo lo demás)*

1. Migración: agregar `affiliate_id` FK nullable a `users`
2. Actualizar seeder: nuevo rol "Paciente" con permisos `patient.*` (dashboard, authorizations, pqrds, wallet, alerts, medications, appointments, chat, emergencies, services)
3. Crear `PatientAuthController` (`POST /api/patient/register`, `POST /api/patient/login`, `GET /api/patient/me`) — registro valida documento contra `affiliates`, crea User con rol Paciente
4. Frontend: `PatientLayoutComponent` (mobile-first con bottom-nav), `PatientGuard`, rutas `/patient/*`, páginas login y registro

### Paso 2: Servicio de IA *(paralelo con Paso 1)*

1. Instalar `openai-php/laravel`, crear `config/openai.php`
2. Crear `AIService.php` con métodos: `explainClinicalStatus()`, `predictRisk()`, `classifyPqrd()`, `explainAuthorization()`, `generateAlerts()`, `triageSymptoms()`
3. Crear `AIController` con endpoints `POST /api/patient/ai/*`

### Paso 3: Mi Salud IA (Dashboard) *(depende de 1 + 2)*

1. `PatientDashboardController` → `GET /api/patient/dashboard` retorna: condiciones activas, medicamentos, próximas citas, alertas continuidad, predicción riesgo IA, explicación clínica en lenguaje simple
2. Frontend: cards mobile-first con datos de salud + sección "Tu salud explicada por IA"

### Paso 4: Mis Autorizaciones *(depende de 1 + 2)*

1. `PatientAuthorizationController` → lista filtrada por affiliate_id + endpoint `/explain` con IA
2. Frontend: lista con badges de estado + timeline + botón "IA Explica"

### Paso 5: Mis PQRD *(depende de 1 + 2)*

1. Migración: campo `attachments` JSON en `pqrds` (o tabla `pqrd_attachments`)
2. `PatientPqrdController` → crear PQRD con multimedia + clasificación IA automática
3. Frontend: formulario con upload foto/video/audio + tracking visual tipo delivery

### Paso 6: Wallet de Salud ⭐ *(depende de 1)*

1. Migración: tablas `patient_wallets`, `wallet_authorizations` (con QR token UUID), `wallet_transactions`
2. Modelos: `PatientWallet`, `WalletAuthorization`, `WalletTransaction`
3. `WalletService.php`: credit/debit/generateQr/validateToken
4. `PatientWalletController`: balance, historial, generar QR, validar token (endpoint IPS)
5. Observer: cuando `Authorization.status` → approved, auto-credita wallet
6. Frontend: balance prominente + desglose + QR full-screen para escaneo en IPS

### Paso 7: Alertas Clínicas *(depende de 1 + 2)*

1. Migración: tabla `patient_alerts` (type, priority, related model, scheduled_at)
2. `AlertGeneratorService` + Command artisan schedule diario
3. `PatientAlertController`: listar, marcar leída
4. Frontend: lista con iconos/prioridades + badge no leídas en nav

### Paso 8: Laravel Reverb (Tiempo Real) *(paralelo con 3-7)*

1. Instalar `laravel/reverb`, configurar channels
2. Eventos: `AuthorizationStatusChanged`, `WalletCredited`, `NewAlert`, `PqrdStatusChanged`
3. Frontend: `RealtimeService` con Laravel Echo + señales reactivas

### Paso 9: Integración API + Tests

1. `PatientApiService` en frontend con todos los métodos
2. Feature tests: registro, dashboard, wallet (crédito/débito/QR), IA
3. Build frontend sin errores

---

## Archivos a crear

### Backend (20+ archivos nuevos)

```
app/Http/Controllers/Api/Patient/
  ├── PatientAuthController.php
  ├── PatientDashboardController.php
  ├── PatientAuthorizationController.php
  ├── PatientPqrdController.php
  ├── PatientWalletController.php
  ├── PatientAlertController.php
  └── AIController.php
app/Models/
  ├── PatientWallet.php
  ├── WalletAuthorization.php
  ├── WalletTransaction.php
  └── PatientAlert.php
app/Services/
  ├── AIService.php
  ├── WalletService.php
  └── AlertGeneratorService.php
app/Events/
  ├── AuthorizationStatusChanged.php
  ├── WalletCredited.php
  ├── NewAlert.php
  └── PqrdStatusChanged.php
app/Observers/
  └── AuthorizationObserver.php
app/Console/Commands/
  └── GeneratePatientAlerts.php
config/
  ├── openai.php
  └── reverb.php
database/migrations/
  ├── 2026_04_19_000001_add_affiliate_id_to_users.php
  ├── 2026_04_19_000002_add_attachments_to_pqrds.php
  ├── 2026_04_19_000003_create_patient_wallet_tables.php
  └── 2026_04_19_000004_create_patient_alerts_table.php
routes/channels.php
```

### Frontend (10+ archivos nuevos)

```
src/app/pages/patient/
  ├── login/patient-login.ts
  ├── register/patient-register.ts
  ├── layout/patient-layout.ts
  ├── dashboard/patient-dashboard.ts
  ├── authorizations/patient-authorizations.ts
  ├── pqrds/patient-pqrds.ts
  ├── wallet/patient-wallet.ts
  └── alerts/patient-alerts.ts
src/app/core/
  ├── guards/patient.guard.ts
  └── services/
      ├── patient-api.service.ts
      └── realtime.service.ts
```

---

## Decisiones

- **Auth paciente**: auto-registro con validación de documento contra `affiliates` (ya hay 50 affiliates en seed)
- **Misma SPA**: rutas `/patient/*` con `PatientLayoutComponent` propio (bottom-nav mobile-first)
- **Real-time**: Laravel Reverb self-hosted + Laravel Echo frontend
- **Wallet QR**: UUID token expirable, validado por IPS via endpoint dedicado
- **IA**: `openai-php/laravel` con GPT-4 Turbo, prompts en español, respuestas cacheadas 5min
- **Scope Fase 1**: Mi Salud IA, Autorizaciones, PQRD, Wallet, Alertas
- **Excluido Fase 1**: Chat/Video (WebRTC), Mapa IPS (Google Maps), Medicamentos detallado, Emergencias IA

---

## Further Considerations

1. **Rate limiting IA**: Las llamadas a OpenAI son costosas (~$0.03/request). Cachear respuestas de `explainClinicalStatus` y `predictRisk` por 1h para el mismo paciente. Limitar a 20 requests/día por paciente.

2. **Seguridad Wallet QR**: Token UUID con expiración 24h + validación que el provider_id que escanea esté autorizado para ese servicio. Considerar firma HMAC adicional en el QR para evitar tokens falsificados.

3. **Seed de prueba**: Crear un affiliate de prueba con autorizaciones, dispensaciones y citas para poder testear el portal completo. Credenciales: `paciente@nexusi360.com` / `Paciente2026!`.

---

## FASE 2 — Avanzado (4 módulos) — Post-MVP

| Módulo | Descripción | Dependencia |
|--------|-------------|-------------|
| Mi Gestor de Caso | Chat real-time + video WebRTC + IA FAQ bot | Reverb (Paso 8) |
| Buscar Servicios | Mapa IPS + filtros + recomendación IA | Google Maps API |
| Medicamentos | Estado dispensación + farmacia + recordatorios | Alertas (Paso 7) |
| Emergencias IA | Input síntomas + triage IA + IPS cercana | AIService (Paso 2) + Geolocation |

---

## Verification

1. `php artisan migrate` — 4 nuevas migraciones sin errores
2. `php artisan db:seed --class=RolesAndPermissionsSeeder` — rol Paciente creado
3. `curl POST /api/patient/register` con CC de affiliate existente → 201 + token
4. `curl GET /api/patient/dashboard` → datos con IA explanation
5. `curl GET /api/patient/wallet` → balance + autorizaciones activas
6. `curl GET /api/patient/wallet/qr/{id}` → QR token válido
7. `curl POST /api/patient/ai/classify-pqrd` → tipo + prioridad asignados
8. `ng build` → sin errores
9. Navegar `/patient/register` → formulario funcional
10. Navegar `/patient/dashboard` → cards con datos + IA
