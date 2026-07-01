<?php

namespace App\Http\Controllers\Api\Patient;

use App\Http\Controllers\Controller;
use App\Models\PatientWallet;
use App\Models\WalletAuthorization;
use App\Services\WalletService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PatientWalletController extends Controller
{
    public function __construct(private WalletService $walletService) {}

    /**
     * Get wallet balance and breakdown by service type.
     */
    public function index(Request $request): JsonResponse
    {
        $affiliateId = $request->user()->affiliate_id;
        $wallet = $this->walletService->getOrCreateWallet($affiliateId);

        $activeAuths = $wallet->authorizations()
            ->where('status', 'active')
            ->with('authorization:id,code,service_description,type')
            ->get()
            ->map(fn ($wa) => [
                'id' => $wa->id,
                'service_type' => $wa->service_type,
                'amount_authorized' => $wa->amount_authorized,
                'amount_used' => $wa->amount_used,
                'remaining' => $wa->remaining,
                'expires_at' => $wa->expires_at?->format('Y-m-d'),
                'authorization_code' => $wa->authorization?->code,
                'service_description' => $wa->authorization?->service_description,
            ]);

        // Balance breakdown by service type
        $breakdown = $wallet->authorizations()
            ->where('status', 'active')
            ->selectRaw('service_type, SUM(amount_authorized - amount_used) as available')
            ->groupBy('service_type')
            ->pluck('available', 'service_type');

        return $this->success([
            'balance_total' => $wallet->balance_total,
            'breakdown' => $breakdown,
            'active_authorizations' => $activeAuths,
        ]);
    }

    /**
     * Transaction history.
     */
    public function history(Request $request): JsonResponse
    {
        $affiliateId = $request->user()->affiliate_id;
        $wallet = PatientWallet::where('affiliate_id', $affiliateId)->first();

        if (!$wallet) {
            return $this->success(['transactions' => [], 'total' => 0]);
        }

        $walletAuthIds = $wallet->authorizations()->pluck('id');

        $transactions = \App\Models\WalletTransaction::whereIn('wallet_authorization_id', $walletAuthIds)
            ->with(['walletAuthorization:id,service_type,authorization_id', 'provider:id,name'])
            ->latest()
            ->paginate(20);

        return $this->paginated($transactions);
    }

    /**
     * Generate QR data for a specific wallet authorization.
     */
    public function qr(Request $request, int $walletAuthorizationId): JsonResponse
    {
        $affiliateId = $request->user()->affiliate_id;
        $wallet = PatientWallet::where('affiliate_id', $affiliateId)->firstOrFail();

        $walletAuth = WalletAuthorization::where('wallet_id', $wallet->id)
            ->where('id', $walletAuthorizationId)
            ->where('status', 'active')
            ->firstOrFail();

        if ($walletAuth->expires_at && $walletAuth->expires_at->isPast()) {
            $walletAuth->update(['status' => 'expired']);
            return $this->error('Esta autorización ha expirado.', 410);
        }

        return $this->success([
            'qr_token' => $walletAuth->qr_token,
            'service_type' => $walletAuth->service_type,
            'amount_available' => $walletAuth->remaining,
            'expires_at' => $walletAuth->expires_at?->format('Y-m-d H:i'),
            'authorization_code' => $walletAuth->authorization?->code,
        ]);
    }

    /**
     * Validate QR token and consume — called by IPS.
     */
    public function validateToken(Request $request): JsonResponse
    {
        $request->validate([
            'qr_token' => 'required|uuid',
            'provider_id' => 'required|exists:providers,id',
            'amount' => 'nullable|numeric|min:0',
        ]);

        try {
            $result = $this->walletService->validateAndConsume(
                $request->qr_token,
                $request->provider_id,
                $request->amount
            );

            return $this->success([
                'transaction_id' => $result['transaction']->id,
                'amount_consumed' => $result['transaction']->amount,
                'remaining_in_authorization' => $result['remaining'],
                'status' => $result['wallet_authorization']->status,
            ], 'Servicio consumido exitosamente.');
        } catch (\RuntimeException $e) {
            return $this->error($e->getMessage(), 422);
        }
    }
}
