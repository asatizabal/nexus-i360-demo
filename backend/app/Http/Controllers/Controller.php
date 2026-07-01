<?php

namespace App\Http\Controllers;

use App\Traits\ApiResponse;
use OpenApi\Attributes as OA;

#[OA\Info(
    version: '1.0.0',
    title: 'NEXUS I360 v2 API',
    description: 'Plataforma AI-Native de intervención forzosa — Nueva EPS',
    contact: new OA\Contact(email: 'admin@nexusi360.com')
)]
#[OA\Server(url: '/api', description: 'API Server')]
#[OA\Server(url: '/api/v1', description: 'API v1 Server')]
#[OA\SecurityScheme(
    securityScheme: 'sanctum',
    type: 'http',
    scheme: 'bearer',
    bearerFormat: 'token',
    description: 'Bearer token from POST /api/auth/login'
)]
abstract class Controller
{
    use ApiResponse;
}
