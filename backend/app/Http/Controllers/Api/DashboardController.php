<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Payout;
use App\Models\Provider;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $data = [
            'users_count' => User::where('is_active', true)->count(),
            'providers_count' => Provider::where('is_active', true)->count(),
            'transactions' => [
                'total' => Transaction::count(),
                'approved' => Transaction::where('status', 'approved')->count(),
                'pending' => Transaction::where('status', 'pending')->count(),
                'total_amount' => Transaction::where('status', 'approved')->sum('amount'),
            ],
            'payouts' => [
                'total' => Payout::count(),
                'approved' => Payout::where('status', 'approved')->count(),
                'pending' => Payout::where('status', 'pending')->count(),
                'total_amount' => Payout::where('status', 'approved')->sum('amount'),
            ],
            'recent_transactions' => Transaction::with('creator')
                ->orderByDesc('created_at')
                ->limit(10)
                ->get(),
            'recent_payouts' => Payout::with('provider', 'creator')
                ->orderByDesc('created_at')
                ->limit(10)
                ->get(),
        ];

        return $this->success($data);
    }
}
