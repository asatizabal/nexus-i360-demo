<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Authorization;
use App\Models\Payout;
use App\Models\ProviderInvoice;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProviderPortalController extends Controller
{
    /**
     * Dashboard del prestador: resumen de cartera, pagos, servicios.
     */
    public function dashboard(Request $request): JsonResponse
    {
        $provider = $request->user()->provider;

        if (! $provider) {
            return $this->error('Usuario no vinculado a un prestador.', 403);
        }

        $pid = $provider->id;

        $cartera = ProviderInvoice::where('provider_id', $pid);
        $payouts = Payout::where('provider_id', $pid);

        $data = [
            'provider' => $provider,
            'cartera' => [
                'total_pendiente' => (float) ProviderInvoice::where('provider_id', $pid)->whereIn('status', ['pending', 'approved'])->sum('amount'),
                'total_pagado' => (float) ProviderInvoice::where('provider_id', $pid)->where('status', 'paid')->sum('amount'),
                'facturas_pendientes' => ProviderInvoice::where('provider_id', $pid)->whereIn('status', ['pending', 'approved'])->count(),
                'facturas_pagadas' => ProviderInvoice::where('provider_id', $pid)->where('status', 'paid')->count(),
            ],
            'pagos' => [
                'total_recibido' => (float) Payout::where('provider_id', $pid)->where('status', 'approved')->sum('amount'),
                'pagos_count' => Payout::where('provider_id', $pid)->where('status', 'approved')->count(),
                'ultimo_pago' => Payout::where('provider_id', $pid)->where('status', 'approved')->orderByDesc('created_at')->first(),
            ],
            'servicios' => [
                'autorizaciones' => Authorization::where('provider_id', $pid)->count(),
                'autorizaciones_mes' => Authorization::where('provider_id', $pid)
                    ->whereMonth('created_at', now()->month)
                    ->whereYear('created_at', now()->year)
                    ->count(),
            ],
            'recent_invoices' => ProviderInvoice::where('provider_id', $pid)
                ->orderByDesc('created_at')
                ->limit(5)
                ->get(),
            'recent_payments' => Payout::where('provider_id', $pid)
                ->where('status', 'approved')
                ->orderByDesc('created_at')
                ->limit(5)
                ->get(),
        ];

        return $this->success($data);
    }

    /**
     * Cartera / Facturas del prestador.
     */
    public function invoices(Request $request): JsonResponse
    {
        $provider = $request->user()->provider;
        if (! $provider) {
            return $this->error('Usuario no vinculado a un prestador.', 403);
        }

        $query = ProviderInvoice::where('provider_id', $provider->id);

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        $invoices = $query->orderByDesc('created_at')
            ->paginate($request->input('per_page', 15));

        return $this->paginated($invoices);
    }

    /**
     * Pagos recibidos por el prestador.
     */
    public function payments(Request $request): JsonResponse
    {
        $provider = $request->user()->provider;
        if (! $provider) {
            return $this->error('Usuario no vinculado a un prestador.', 403);
        }

        $payouts = Payout::where('provider_id', $provider->id)
            ->with('creator')
            ->orderByDesc('created_at')
            ->paginate($request->input('per_page', 15));

        return $this->paginated($payouts);
    }

    /**
     * Servicios prestados (autorizaciones vinculadas).
     */
    public function services(Request $request): JsonResponse
    {
        $provider = $request->user()->provider;
        if (! $provider) {
            return $this->error('Usuario no vinculado a un prestador.', 403);
        }

        $auths = Authorization::where('provider_id', $provider->id)
            ->orderByDesc('created_at')
            ->paginate($request->input('per_page', 15));

        return $this->paginated($auths);
    }

    /**
     * Conciliación / Reporte mensual.
     */
    public function reconciliation(Request $request): JsonResponse
    {
        $provider = $request->user()->provider;
        if (! $provider) {
            return $this->error('Usuario no vinculado a un prestador.', 403);
        }

        $pid = $provider->id;

        // Últimos 6 meses de resumen
        $months = [];
        for ($i = 0; $i < 6; $i++) {
            $date = now()->subMonths($i);
            $m = $date->month;
            $y = $date->year;

            $facturado = (float) ProviderInvoice::where('provider_id', $pid)
                ->whereMonth('service_period_start', $m)->whereYear('service_period_start', $y)
                ->sum('amount');

            $pagado = (float) ProviderInvoice::where('provider_id', $pid)
                ->where('status', 'paid')
                ->whereMonth('paid_at', $m)->whereYear('paid_at', $y)
                ->sum('amount');

            $servicios = Authorization::where('provider_id', $pid)
                ->whereMonth('created_at', $m)->whereYear('created_at', $y)
                ->count();

            $months[] = [
                'month' => $date->translatedFormat('M Y'),
                'facturado' => $facturado,
                'pagado' => $pagado,
                'pendiente' => $facturado - $pagado,
                'servicios' => $servicios,
            ];
        }

        return $this->success([
            'provider' => $provider->only('id', 'name', 'nit'),
            'months' => $months,
            'totals' => [
                'total_facturado' => collect($months)->sum('facturado'),
                'total_pagado' => collect($months)->sum('pagado'),
                'total_pendiente' => collect($months)->sum('pendiente'),
                'total_servicios' => collect($months)->sum('servicios'),
            ],
        ]);
    }
}
