<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\Authorization;
use App\Models\CaseRecord;
use App\Models\Payout;
use App\Models\Pqrd;
use App\Models\Transaction;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReportController extends Controller
{
    public function summary(Request $request): JsonResponse
    {
        $from = $request->input('from', now()->startOfMonth()->toDateString());
        $to = $request->input('to', now()->toDateString());

        return $this->success([
            'period' => ['from' => $from, 'to' => $to],
            'transactions' => [
                'count' => Transaction::whereBetween('created_at', [$from, $to])->count(),
                'total_amount' => Transaction::whereBetween('created_at', [$from, $to])->where('status', 'approved')->sum('amount'),
                'by_status' => Transaction::whereBetween('created_at', [$from, $to])
                    ->selectRaw('status, count(*) as count, sum(amount) as total')
                    ->groupBy('status')->get(),
            ],
            'payouts' => [
                'count' => Payout::whereBetween('created_at', [$from, $to])->count(),
                'total_amount' => Payout::whereBetween('created_at', [$from, $to])->where('status', 'approved')->sum('amount'),
                'by_status' => Payout::whereBetween('created_at', [$from, $to])
                    ->selectRaw('status, count(*) as count, sum(amount) as total')
                    ->groupBy('status')->get(),
            ],
            'authorizations' => [
                'total' => Authorization::whereBetween('created_at', [$from, $to])->count(),
                'by_status' => Authorization::whereBetween('created_at', [$from, $to])
                    ->selectRaw('status, count(*) as count')
                    ->groupBy('status')->get(),
                'by_type' => Authorization::whereBetween('created_at', [$from, $to])
                    ->selectRaw('type, count(*) as count')
                    ->groupBy('type')->get(),
            ],
            'pqrds' => [
                'total' => Pqrd::whereBetween('created_at', [$from, $to])->count(),
                'open' => Pqrd::whereBetween('created_at', [$from, $to])->where('status', 'open')->count(),
                'resolved' => Pqrd::whereBetween('created_at', [$from, $to])->where('status', 'resolved')->count(),
                'by_type' => Pqrd::whereBetween('created_at', [$from, $to])
                    ->selectRaw('type, count(*) as count')
                    ->groupBy('type')->get(),
            ],
            'cases' => [
                'total' => CaseRecord::whereBetween('created_at', [$from, $to])->count(),
                'open' => CaseRecord::whereBetween('created_at', [$from, $to])->where('status', 'open')->count(),
                'escalated' => CaseRecord::whereBetween('created_at', [$from, $to])->where('status', 'escalated')->count(),
            ],
            'appointments' => [
                'total' => Appointment::whereBetween('created_at', [$from, $to])->count(),
                'by_status' => Appointment::whereBetween('created_at', [$from, $to])
                    ->selectRaw('status, count(*) as count')
                    ->groupBy('status')->get(),
            ],
        ]);
    }

    public function kpis(): JsonResponse
    {
        $weekStart = now()->startOfWeek();
        $weekEnd = now()->endOfWeek();

        $payoutsWeek = Payout::whereBetween('created_at', [$weekStart, $weekEnd]);
        $payoutsApproved = (clone $payoutsWeek)->where('status', 'approved');
        $payoutsTotal = (clone $payoutsWeek)->count();

        return $this->success([
            'semaforo_financiero' => [
                'pagos_ejecutados' => $payoutsApproved->count(),
                'pagos_planeados' => $payoutsTotal ?: 1,
                'porcentaje' => $payoutsTotal > 0 ? round($payoutsApproved->count() / $payoutsTotal * 100, 1) : 0,
                'meta' => 85,
            ],
            'pqrd' => [
                'open' => Pqrd::where('status', 'open')->count(),
                'overdue' => Pqrd::where('status', 'open')->where('due_at', '<', now())->count(),
                'resolved_this_week' => Pqrd::whereBetween('resolved_at', [$weekStart, $weekEnd])->count(),
            ],
            'autorizaciones' => [
                'pending' => Authorization::where('status', 'pending')->count(),
                'approved_today' => Authorization::where('status', 'approved')->whereDate('authorized_at', today())->count(),
                'expired' => Authorization::where('status', 'pending')->where('expires_at', '<', now())->count(),
            ],
            'casos' => [
                'open' => CaseRecord::where('status', 'open')->count(),
                'escalated' => CaseRecord::where('status', 'escalated')->count(),
                'critical' => CaseRecord::where('priority', 'critica')->whereIn('status', ['open', 'in_progress', 'escalated'])->count(),
            ],
            'red_prestadora' => [
                'active_providers' => \App\Models\Provider::where('is_active', true)->count(),
                'kyc_pending' => \App\Models\Provider::where('is_active', true)->where('kyc_verified', false)->count(),
            ],
        ]);
    }
}
