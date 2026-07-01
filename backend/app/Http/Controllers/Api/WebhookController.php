<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Payout;
use App\Models\Transaction;
use App\Services\HelppiuPayService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class WebhookController extends Controller
{
    public function helppiu(Request $request): JsonResponse
    {
        $payload = $request->getContent();
        $signature = $request->header('X-Helppiu-Signature', '');

        if (! HelppiuPayService::verifyWebhookSignature($payload, $signature)) {
            Log::warning('HelppiuPay webhook: firma inválida', [
                'signature' => $signature,
                'ip' => $request->ip(),
            ]);

            return $this->error('Firma inválida.', 401);
        }

        $data = $request->json()->all();
        $event = $data['event'] ?? '';
        $object = $data['data'] ?? [];

        Log::info("HelppiuPay webhook: {$event}", ['reference' => $object['reference'] ?? null]);

        match ($event) {
            'transaction.approved' => $this->handleCheckoutCompleted($object),
            'transaction.declined', 'transaction.failed', 'transaction.expired' => $this->handleCheckoutExpired($object),
            'checkout.completed' => $this->handleCheckoutCompleted($object),
            'payout.completed' => $this->handlePayoutCompleted($object),
            'payout.failed' => $this->handlePayoutFailed($object),
            default => Log::info("HelppiuPay webhook evento no manejado: {$event}"),
        };

        return $this->success(['received' => true]);
    }

    private function handleCheckoutCompleted(array $data): void
    {
        $transaction = Transaction::where('reference', $data['reference'] ?? '')->first();
        if (! $transaction) return;

        $transaction->update([
            'status' => 'approved',
            'payment_method' => $data['payment_method'] ?? null,
            'helppiu_response' => $data,
            'webhook_received_at' => now(),
        ]);
    }

    private function handleCheckoutExpired(array $data): void
    {
        $transaction = Transaction::where('reference', $data['reference'] ?? '')->first();
        if (! $transaction) return;

        $transaction->update([
            'status' => 'expired',
            'helppiu_response' => $data,
            'webhook_received_at' => now(),
        ]);
    }

    private function handlePayoutCompleted(array $data): void
    {
        $payout = Payout::where('reference', $data['reference'] ?? '')->first();
        if (! $payout) return;

        $payout->update([
            'status' => 'approved',
            'helppiu_response' => $data,
            'webhook_received_at' => now(),
        ]);
    }

    private function handlePayoutFailed(array $data): void
    {
        $payout = Payout::where('reference', $data['reference'] ?? '')->first();
        if (! $payout) return;

        $payout->update([
            'status' => 'declined',
            'helppiu_response' => $data,
            'webhook_received_at' => now(),
        ]);
    }
}
