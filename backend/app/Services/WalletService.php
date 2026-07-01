<?php

namespace App\Services;

use App\Models\Authorization;
use App\Models\PatientWallet;
use App\Models\WalletAuthorization;
use App\Models\WalletTransaction;
use Illuminate\Support\Str;

class WalletService
{
    /**
     * Get or create wallet for an affiliate.
     */
    public function getOrCreateWallet(int $affiliateId): PatientWallet
    {
        return PatientWallet::firstOrCreate(
            ['affiliate_id' => $affiliateId],
            ['balance_total' => 0]
        );
    }

    /**
     * Credit wallet from approved authorization.
     */
    public function creditFromAuthorization(Authorization $authorization, float $amount): WalletAuthorization
    {
        $wallet = $this->getOrCreateWallet($authorization->affiliate_id);

        $walletAuth = WalletAuthorization::create([
            'wallet_id' => $wallet->id,
            'authorization_id' => $authorization->id,
            'service_type' => $this->mapAuthType($authorization->type),
            'amount_authorized' => $amount,
            'amount_used' => 0,
            'status' => 'active',
            'qr_token' => Str::uuid()->toString(),
            'expires_at' => $authorization->expires_at ?? now()->addDays(30),
        ]);

        WalletTransaction::create([
            'wallet_authorization_id' => $walletAuth->id,
            'type' => 'credit',
            'amount' => $amount,
            'description' => "Autorización #{$authorization->code}: {$authorization->service_description}",
        ]);

        $wallet->increment('balance_total', $amount);

        return $walletAuth;
    }

    /**
     * Debit from wallet when service is used at IPS.
     */
    public function debitFromUsage(WalletAuthorization $walletAuth, int $providerId, float $amount): WalletTransaction
    {
        if ($walletAuth->status !== 'active') {
            throw new \RuntimeException('Esta autorización no está activa.');
        }

        if ($amount > $walletAuth->remaining) {
            throw new \RuntimeException('Monto excede el saldo disponible de esta autorización.');
        }

        $transaction = WalletTransaction::create([
            'wallet_authorization_id' => $walletAuth->id,
            'type' => 'debit',
            'amount' => $amount,
            'description' => "Uso de servicio en IPS",
            'provider_id' => $providerId,
        ]);

        $walletAuth->increment('amount_used', $amount);

        if ((float) $walletAuth->fresh()->amount_used >= (float) $walletAuth->amount_authorized) {
            $walletAuth->update(['status' => 'used', 'used_at' => now(), 'provider_id' => $providerId]);
        }

        $walletAuth->wallet->decrement('balance_total', $amount);

        return $transaction;
    }

    /**
     * Validate QR token and consume service.
     */
    public function validateAndConsume(string $qrToken, int $providerId, ?float $amount = null): array
    {
        $walletAuth = WalletAuthorization::where('qr_token', $qrToken)->first();

        if (!$walletAuth) {
            throw new \RuntimeException('Token no válido.');
        }

        if ($walletAuth->status !== 'active') {
            throw new \RuntimeException('Esta autorización ya fue utilizada o está expirada.');
        }

        if ($walletAuth->expires_at && $walletAuth->expires_at->isPast()) {
            $walletAuth->update(['status' => 'expired']);
            throw new \RuntimeException('Esta autorización ha expirado.');
        }

        $useAmount = $amount ?? $walletAuth->remaining;
        $transaction = $this->debitFromUsage($walletAuth, $providerId, $useAmount);

        return [
            'transaction' => $transaction,
            'wallet_authorization' => $walletAuth->fresh(),
            'remaining' => $walletAuth->fresh()->remaining,
        ];
    }

    private function mapAuthType(string $type): string
    {
        return match ($type) {
            'medicamento' => 'medicamento',
            'procedimiento' => 'procedimiento',
            'consulta' => 'consulta',
            'hospitalizacion' => 'hospitalizacion',
            'laboratorio' => 'laboratorio',
            default => 'consulta',
        };
    }
}
