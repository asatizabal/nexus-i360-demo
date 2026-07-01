<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use OpenApi\Attributes as OA;

class HealthController extends Controller
{
    #[OA\Get(
        path: '/health',
        summary: 'Health check',
        tags: ['Sistema'],
        responses: [
            new OA\Response(response: 200, description: 'API healthy'),
            new OA\Response(response: 503, description: 'API degraded'),
        ]
    )]
    public function index(): JsonResponse
    {
        $dbOk = false;
        try {
            DB::connection()->getPdo();
            $dbOk = true;
        } catch (\Throwable) {
        }

        $status = $dbOk ? 'healthy' : 'degraded';

        return response()->json([
            'success' => true,
            'data' => [
                'status' => $status,
                'version' => config('app.version', '2.0.0'),
                'environment' => config('app.env'),
                'database' => $dbOk ? 'connected' : 'disconnected',
                'timestamp' => now()->toIso8601String(),
            ],
        ], $dbOk ? 200 : 503);
    }
}
