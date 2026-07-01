<?php

namespace App\Services;

use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class HelppiuPayService
{
    private PendingRequest $http;

    public function __construct()
    {
        $key = config('helppiu.api_key');
        $secret = config('helppiu.secret');

        $this->http = Http::baseUrl(config('helppiu.base_url'))
            ->withHeaders([
                'Authorization' => "Bearer {$key}:{$secret}",
                'Content-Type' => 'application/json',
            ])
            ->timeout(30);
    }

    /**
     * Crear sesión de checkout (Pay-in) para copagos/medicamentos.
     */
    public function createCheckoutSession(array $data): array
    {
        $payload = [
            'amount' => $data['amount'],
            'reference' => $data['reference'] ?? 'NEXUS-' . Str::uuid()->toString(),
            'description' => $data['description'] ?? 'Pago NEXUS I360',
            'success_url' => $data['success_url'] ?? config('app.frontend_url') . '/pagos/exitoso',
            'cancel_url' => $data['cancel_url'] ?? config('app.frontend_url') . '/pagos/cancelado',
        ];

        if (! empty($data['customer_email'])) {
            $payload['customer_email'] = $data['customer_email'];
        }
        if (! empty($data['customer_name'])) {
            $payload['customer_name'] = $data['customer_name'];
        }

        $response = $this->http->post('/checkout-sessions', $payload);

        return $response->json();
    }

    /**
     * Crear payout Bre-B (Pay-out) para dispersión a IPS.
     */
    public function createPayout(array $data): array
    {
        $payload = [
            'amount' => $data['amount'],
            'brev_key' => $data['brev_key'],
        ];

        if (! empty($data['notes'])) {
            $payload['notes'] = $data['notes'];
        }
        if (! empty($data['otp_code'])) {
            $payload['otp_code'] = $data['otp_code'];
        }

        $response = $this->http->post('/payouts', $payload);

        return $response->json();
    }

    /**
     * Consultar balance de wallet.
     */
    public function getBalance(): array
    {
        $response = $this->http->get('/wallet/balance');

        return $response->json();
    }

    /**
     * Obtener detalle de una sesión de checkout.
     */
    public function getCheckoutSession(string $sessionId): array
    {
        $response = $this->http->get("/checkout-sessions/{$sessionId}");

        return $response->json();
    }

    /**
     * Obtener detalle de un payout.
     */
    public function getPayout(string $payoutId): array
    {
        $response = $this->http->get("/payouts/{$payoutId}");

        return $response->json();
    }

    /**
     * Verificar firma HMAC-SHA256 de webhook.
     */
    public static function verifyWebhookSignature(string $payload, string $signature): bool
    {
        $secret = config('helppiu.webhook_secret');
        if (empty($secret)) {
            return false;
        }

        $computed = hash_hmac('sha256', $payload, $secret);

        return hash_equals($computed, $signature);
    }
}
