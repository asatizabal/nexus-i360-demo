<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Payout;
use App\Models\Provider;
use App\Models\Transaction;
use App\Services\HelppiuPayService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

use OpenApi\Attributes as OA;

class PayoutController extends Controller
{
    public function __construct(private HelppiuPayService $helppiu) {}

    #[OA\Get(
        path: '/payouts',
        summary: 'Listar payouts (Pay-out)',
        security: [['sanctum' => []]],
        tags: ['Payouts'],
        parameters: [
            new OA\Parameter(name: 'status', in: 'query', required: false, schema: new OA\Schema(type: 'string')),
            new OA\Parameter(name: 'provider_id', in: 'query', required: false, schema: new OA\Schema(type: 'integer')),
        ],
        responses: [
            new OA\Response(response: 200, description: 'Lista paginada de payouts'),
        ]
    )]
    public function index(Request $request): JsonResponse
    {
        $query = Payout::with('provider', 'creator');

        // PS users only see their own provider's payouts
        $user = $request->user();
        if ($user->provider_id) {
            $query->where('provider_id', $user->provider_id);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }
        if ($request->filled('provider_id')) {
            $query->where('provider_id', $request->input('provider_id'));
        }

        $payouts = $query->orderByDesc('created_at')
            ->paginate($request->input('per_page', 15));

        return $this->paginated($payouts);
    }

    #[OA\Post(
        path: '/payouts',
        summary: 'Crear payout (dispersión Bre-B)',
        security: [['sanctum' => []]],
        tags: ['Payouts'],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['provider_id', 'amount'],
                properties: [
                    new OA\Property(property: 'provider_id', type: 'integer'),
                    new OA\Property(property: 'amount', type: 'number', minimum: 100),
                    new OA\Property(property: 'description', type: 'string', nullable: true),
                ]
            )
        ),
        responses: [
            new OA\Response(response: 201, description: 'Payout creado'),
            new OA\Response(response: 202, description: 'Requiere OTP'),
            new OA\Response(response: 422, description: 'KYC no verificado'),
        ]
    )]
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'provider_id' => 'required|exists:providers,id',
            'amount' => 'required|numeric|min:100',
            'description' => 'nullable|string|max:500',
        ]);

        $provider = Provider::findOrFail($data['provider_id']);

        if (! $provider->kyc_verified) {
            return $this->error('El prestador no tiene verificación KYC completa.', 422);
        }

        $reference = 'PAYOUT-' . strtoupper(Str::random(12));

        $result = $this->helppiu->createPayout([
            'amount' => $data['amount'],
            'brev_key' => $provider->bre_b_key,
            'notes' => $data['description'] ?? "Dispersión continuidad {$provider->name}",
        ]);

        // HelppiuPay puede requerir OTP para montos altos
        if (isset($result['requires_otp']) && $result['requires_otp']) {
            return response()->json([
                'success' => true,
                'message' => $result['message'] ?? 'Se requiere código OTP. Revisa tu email/WhatsApp.',
                'data' => [
                    'requires_otp' => true,
                    'provider_id' => $provider->id,
                    'amount' => $data['amount'],
                    'reference' => $reference,
                ],
            ], 202);
        }

        $payout = Payout::create([
            'reference' => $result['reference'] ?? $reference,
            'helppiu_payout_id' => $result['id'] ?? null,
            'provider_id' => $provider->id,
            'amount' => $data['amount'],
            'status' => $result['status'] ?? 'pending',
            'bre_b_key' => $provider->bre_b_key,
            'description' => $data['description'] ?? null,
            'helppiu_response' => $result,
            'created_by' => $request->user()->id,
        ]);

        return $this->created($payout->load('provider'));
    }

    public function show(Payout $payout): JsonResponse
    {
        return $this->success($payout->load('provider', 'creator'));
    }

    #[OA\Get(
        path: '/wallet/balance',
        summary: 'Consultar balance wallet',
        security: [['sanctum' => []]],
        tags: ['Payouts'],
        responses: [
            new OA\Response(response: 200, description: 'Balance actual'),
        ]
    )]
    public function balance(): JsonResponse
    {
        try {
            $balance = $this->helppiu->getBalance();
            if (!empty($balance)) {
                return $this->success($balance);
            }
        } catch (\Throwable $e) {
            // Fallback to simulated balance
        }

        $totalIn = Transaction::where('status', 'approved')->sum('amount');
        $totalOut = Payout::where('status', 'approved')->sum('amount');

        return $this->success([
            'balance' => $totalIn - $totalOut,
            'total_in' => $totalIn,
            'total_out' => $totalOut,
            'currency' => 'COP',
            'simulated' => true,
        ]);
    }
}
