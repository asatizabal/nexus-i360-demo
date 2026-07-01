<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use App\Services\HelppiuPayService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

use OpenApi\Attributes as OA;

class TransactionController extends Controller
{
    public function __construct(private HelppiuPayService $helppiu) {}

    #[OA\Get(
        path: '/transactions',
        summary: 'Listar transacciones (Pay-in)',
        security: [['sanctum' => []]],
        tags: ['Transacciones'],
        parameters: [
            new OA\Parameter(name: 'status', in: 'query', required: false, schema: new OA\Schema(type: 'string', enum: ['pending', 'approved', 'expired'])),
            new OA\Parameter(name: 'type', in: 'query', required: false, schema: new OA\Schema(type: 'string', enum: ['payin', 'copago', 'medicamento'])),
            new OA\Parameter(name: 'per_page', in: 'query', required: false, schema: new OA\Schema(type: 'integer', default: 15)),
        ],
        responses: [
            new OA\Response(response: 200, description: 'Lista paginada de transacciones'),
        ]
    )]
    public function index(Request $request): JsonResponse
    {
        $query = Transaction::with('creator');

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }
        if ($request->filled('type')) {
            $query->where('type', $request->input('type'));
        }

        $transactions = $query->orderByDesc('created_at')
            ->paginate($request->input('per_page', 15));

        return $this->paginated($transactions);
    }

    #[OA\Post(
        path: '/transactions',
        summary: 'Crear transacción (checkout HelppiuPay)',
        security: [['sanctum' => []]],
        tags: ['Transacciones'],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['amount', 'type'],
                properties: [
                    new OA\Property(property: 'amount', type: 'number', minimum: 100),
                    new OA\Property(property: 'type', type: 'string', enum: ['payin', 'copago', 'medicamento']),
                    new OA\Property(property: 'description', type: 'string', nullable: true),
                ]
            )
        ),
        responses: [
            new OA\Response(response: 201, description: 'Transacción creada con URL de checkout'),
        ]
    )]
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'amount' => 'required|numeric|min:100',
            'type' => 'required|in:payin,copago,medicamento',
            'description' => 'nullable|string|max:500',
            'affiliate_id' => 'nullable|string|max:30',
            'affiliate_name' => 'nullable|string|max:200',
            'affiliate_document' => 'nullable|string|max:30',
            'authorization_number' => 'nullable|string|max:30',
            'customer' => 'nullable|array',
            'customer.name' => 'nullable|string',
            'customer.email' => 'nullable|email',
            'customer.phone' => 'nullable|string',
        ]);

        $reference = 'NEXUS-' . strtoupper(Str::random(12));

        $session = $this->helppiu->createCheckoutSession([
            'amount' => $data['amount'],
            'reference' => $reference,
            'description' => $data['description'] ?? "Pago {$data['type']} NEXUS I360",
            'customer_email' => $data['customer']['email'] ?? null,
            'customer_name' => $data['customer']['name'] ?? null,
        ]);

        $transaction = Transaction::create([
            'reference' => $reference,
            'helppiu_session_id' => $session['id'] ?? null,
            'type' => $data['type'],
            'status' => 'pending',
            'amount' => $data['amount'],
            'description' => $data['description'] ?? null,
            'affiliate_id' => $data['affiliate_id'] ?? null,
            'affiliate_name' => $data['affiliate_name'] ?? null,
            'affiliate_document' => $data['affiliate_document'] ?? null,
            'authorization_number' => $data['authorization_number'] ?? null,
            'helppiu_response' => $session,
            'created_by' => $request->user()->id,
        ]);

        return $this->created([
            'transaction' => $transaction,
            'checkout_url' => $session['url'] ?? null,
        ]);
    }

    public function show(Transaction $transaction): JsonResponse
    {
        return $this->success($transaction->load('creator'));
    }
}
