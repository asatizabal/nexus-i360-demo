<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Authorization;
use App\Services\WalletService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class AuthorizationController extends Controller
{
    public function __construct(private WalletService $walletService) {}

    public function index(Request $request): JsonResponse
    {
        $query = Authorization::with('provider', 'creator');

        // PS users only see their own provider's authorizations
        $user = $request->user();
        if ($user->provider_id) {
            $query->where('provider_id', $user->provider_id);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }
        if ($request->filled('type')) {
            $query->where('type', $request->input('type'));
        }
        if ($request->filled('affiliate_id')) {
            $query->where('affiliate_id', $request->input('affiliate_id'));
        }
        if ($request->filled('search')) {
            $s = $request->input('search');
            $query->where(function ($q) use ($s) {
                $q->where('affiliate_name', 'like', "%{$s}%")
                  ->orWhere('affiliate_document', 'like', "%{$s}%")
                  ->orWhere('code', 'like', "%{$s}%");
            });
        }

        return $this->paginated(
            $query->orderByDesc('created_at')->paginate($request->input('per_page', 15))
        );
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'affiliate_id' => 'required|string|max:30',
            'affiliate_name' => 'required|string|max:255',
            'affiliate_document' => 'nullable|string|max:20',
            'type' => 'required|in:consulta,procedimiento,hospitalizacion,medicamento,laboratorio',
            'service_description' => 'required|string',
            'diagnosis_code' => 'nullable|string|max:20',
            'diagnosis_description' => 'nullable|string',
            'provider_id' => 'nullable|exists:providers,id',
            'expires_at' => 'nullable|date|after:today',
            'notes' => 'nullable|string',
        ]);

        $data['code'] = 'AUT-' . strtoupper(Str::random(8));
        $data['status'] = 'pending';
        $data['created_by'] = $request->user()->id;

        $auth = Authorization::create($data);

        return $this->created($auth->load('provider'));
    }

    public function show(Request $request, Authorization $authorization): JsonResponse
    {
        $user = $request->user();
        if ($user->provider_id && $authorization->provider_id !== $user->provider_id) {
            return $this->error('No autorizado.', 403);
        }

        return $this->success($authorization->load('provider', 'creator'));
    }

    public function update(Request $request, Authorization $authorization): JsonResponse
    {
        $data = $request->validate([
            'status' => 'sometimes|in:pending,approved,denied,expired,cancelled',
            'provider_id' => 'nullable|exists:providers,id',
            'expires_at' => 'nullable|date',
            'notes' => 'nullable|string',
            'wallet_amount' => 'nullable|numeric|min:0',
        ]);

        $walletAmount = $data['wallet_amount'] ?? null;
        unset($data['wallet_amount']);

        $isApproving = isset($data['status'])
            && $data['status'] === 'approved'
            && $authorization->status !== 'approved';

        if ($isApproving) {
            $data['authorized_at'] = now();
        }

        DB::transaction(function () use ($authorization, $data, $isApproving, $walletAmount) {
            $authorization->update($data);

            if ($isApproving && $walletAmount !== null && $walletAmount > 0) {
                $this->walletService->creditFromAuthorization($authorization->fresh(), (float) $walletAmount);
            }
        });

        return $this->success($authorization->fresh()->load('provider', 'creator'));
    }

    /**
     * Wallet snapshot for an affiliate — admin view.
     */
    public function walletForAffiliate(Request $request, string $affiliateId): JsonResponse
    {
        $wallet = $this->walletService->getOrCreateWallet((int) $affiliateId);

        $authorizations = $wallet->authorizations()
            ->with('authorization:id,code,service_description,type,status')
            ->latest()
            ->get()
            ->map(fn ($wa) => [
                'id' => $wa->id,
                'service_type' => $wa->service_type,
                'amount_authorized' => $wa->amount_authorized,
                'amount_used' => $wa->amount_used,
                'remaining' => $wa->remaining,
                'status' => $wa->status,
                'qr_token' => $wa->qr_token,
                'expires_at' => $wa->expires_at?->format('Y-m-d'),
                'used_at' => $wa->used_at?->format('Y-m-d H:i'),
                'authorization_code' => $wa->authorization?->code,
                'service_description' => $wa->authorization?->service_description,
            ]);

        return $this->success([
            'balance_total' => $wallet->balance_total,
            'authorizations' => $authorizations,
        ]);
    }

    public function destroy(Authorization $authorization): JsonResponse
    {
        $authorization->delete();
        return $this->noContent('Autorización eliminada.');
    }
}
