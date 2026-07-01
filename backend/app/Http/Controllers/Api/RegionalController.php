<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Regional;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class RegionalController extends Controller
{
    public function index(): JsonResponse
    {
        return $this->success(Regional::withCount('users', 'providers')->orderBy('name')->get());
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'code' => 'required|string|max:10|unique:regionals,code',
            'department' => 'nullable|string|max:255',
        ]);

        return $this->created(Regional::create($data));
    }

    public function show(Regional $regional): JsonResponse
    {
        return $this->success($regional->load('users', 'providers'));
    }

    public function update(Request $request, Regional $regional): JsonResponse
    {
        $data = $request->validate([
            'name' => 'sometimes|string|max:255',
            'code' => ['sometimes', 'string', 'max:10', Rule::unique('regionals')->ignore($regional->id)],
            'department' => 'nullable|string|max:255',
            'is_active' => 'sometimes|boolean',
        ]);

        $regional->update($data);
        return $this->success($regional);
    }

    public function destroy(Regional $regional): JsonResponse
    {
        $regional->delete();
        return $this->noContent('Regional eliminada.');
    }
}
