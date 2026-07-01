<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CaseFollowUp;
use App\Models\CaseRecord;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CaseRecordController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = CaseRecord::with('regional', 'assignee', 'creator');

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }
        if ($request->filled('priority')) {
            $query->where('priority', $request->input('priority'));
        }
        if ($request->filled('type')) {
            $query->where('type', $request->input('type'));
        }
        if ($request->filled('assigned_to')) {
            $query->where('assigned_to', $request->input('assigned_to'));
        }
        if ($request->filled('regional_id')) {
            $query->where('regional_id', $request->input('regional_id'));
        }
        if ($request->filled('search')) {
            $s = $request->input('search');
            $query->where(function ($q) use ($s) {
                $q->where('affiliate_name', 'like', "%{$s}%")
                  ->orWhere('case_number', 'like', "%{$s}%")
                  ->orWhere('affiliate_document', 'like', "%{$s}%");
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
            'type' => 'required|in:general,medicamento,continuidad,acceso,urgencia',
            'priority' => 'required|in:baja,media,alta,critica',
            'description' => 'required|string',
            'regional_id' => 'nullable|exists:regionals,id',
            'assigned_to' => 'nullable|exists:users,id',
        ]);

        $data['case_number'] = 'CASO-' . strtoupper(Str::random(8));
        $data['status'] = 'open';
        $data['created_by'] = $request->user()->id;

        $case = CaseRecord::create($data);

        return $this->created($case->load('regional', 'assignee'));
    }

    public function show(CaseRecord $caseRecord): JsonResponse
    {
        return $this->success($caseRecord->load('regional', 'assignee', 'escalatedTo', 'creator', 'followUps.creator'));
    }

    public function update(Request $request, CaseRecord $caseRecord): JsonResponse
    {
        $data = $request->validate([
            'status' => 'sometimes|in:open,in_progress,escalated,resolved,closed',
            'priority' => 'sometimes|in:baja,media,alta,critica',
            'assigned_to' => 'nullable|exists:users,id',
            'escalated_to' => 'nullable|exists:users,id',
            'escalation_reason' => 'nullable|string',
            'resolution' => 'nullable|string',
        ]);

        if (isset($data['status']) && $data['status'] === 'resolved' && !$caseRecord->resolved_at) {
            $data['resolved_at'] = now();
        }
        if (isset($data['escalated_to'])) {
            $data['status'] = 'escalated';
        }

        $caseRecord->update($data);

        return $this->success($caseRecord->load('regional', 'assignee', 'escalatedTo'));
    }

    public function addFollowUp(Request $request, CaseRecord $caseRecord): JsonResponse
    {
        $data = $request->validate([
            'note' => 'required|string',
            'action_taken' => 'nullable|string|max:255',
        ]);

        $data['created_by'] = $request->user()->id;

        $followUp = $caseRecord->followUps()->create($data);

        return $this->created($followUp->load('creator'));
    }

    public function destroy(CaseRecord $caseRecord): JsonResponse
    {
        $caseRecord->delete();
        return $this->noContent('Caso eliminado.');
    }
}
