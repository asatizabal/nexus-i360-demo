<?php

use App\Http\Controllers\Api\HealthController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes — NEXUS I360
|--------------------------------------------------------------------------
|
| Versionado: /api/v1/... (explícito) y /api/... (compatibilidad)
| Ambas rutas cargan el mismo archivo routes/api/v1.php
|
*/

// ── Health Check (público) ──
Route::get('/health', [HealthController::class, 'index']);

// ── V1 Routes (explícito: /api/v1/...) ──
Route::prefix('v1')->group(base_path('routes/api/v1.php'));

// ── Legacy compatibility (/api/...) — same as v1 ──
require base_path('routes/api/v1.php');
