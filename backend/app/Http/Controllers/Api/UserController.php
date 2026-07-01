<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

use OpenApi\Attributes as OA;

class UserController extends Controller
{
    #[OA\Get(
        path: '/users',
        summary: 'Listar usuarios',
        security: [['sanctum' => []]],
        tags: ['Usuarios'],
        parameters: [
            new OA\Parameter(name: 'search', in: 'query', required: false, schema: new OA\Schema(type: 'string')),
            new OA\Parameter(name: 'role', in: 'query', required: false, schema: new OA\Schema(type: 'string')),
            new OA\Parameter(name: 'per_page', in: 'query', required: false, schema: new OA\Schema(type: 'integer', default: 15)),
        ],
        responses: [
            new OA\Response(response: 200, description: 'Lista paginada de usuarios'),
            new OA\Response(response: 401, description: 'No autenticado'),
        ]
    )]
    public function index(Request $request): JsonResponse
    {
        $query = User::with('regional', 'roles');

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('document_number', 'like', "%{$search}%");
            });
        }

        if ($request->filled('role')) {
            $query->role($request->input('role'));
        }

        if ($request->filled('regional_id')) {
            $query->where('regional_id', $request->input('regional_id'));
        }

        $users = $query->orderBy('name')->paginate($request->input('per_page', 15));

        return $this->paginated($users);
    }

    #[OA\Post(
        path: '/users',
        summary: 'Crear usuario',
        security: [['sanctum' => []]],
        tags: ['Usuarios'],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['name', 'email', 'password', 'roles'],
                properties: [
                    new OA\Property(property: 'name', type: 'string'),
                    new OA\Property(property: 'email', type: 'string', format: 'email'),
                    new OA\Property(property: 'password', type: 'string', minLength: 8),
                    new OA\Property(property: 'roles', type: 'array', items: new OA\Items(type: 'string')),
                    new OA\Property(property: 'regional_id', type: 'integer', nullable: true),
                ]
            )
        ),
        responses: [
            new OA\Response(response: 201, description: 'Usuario creado'),
            new OA\Response(response: 422, description: 'Error de validación'),
        ]
    )]
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:8',
            'document_type' => 'nullable|string|in:CC,CE,TI,PA,NIT',
            'document_number' => 'nullable|string|max:20',
            'phone' => 'nullable|string|max:20',
            'regional_id' => 'nullable|exists:regionals,id',
            'roles' => 'required|array|min:1',
            'roles.*' => 'string|exists:roles,name',
        ]);

        $data['password'] = Hash::make($data['password']);
        $roles = $data['roles'];
        unset($data['roles']);

        $user = User::create($data);
        $user->assignRole($roles);

        return $this->created($user->load('regional', 'roles'));
    }

    #[OA\Get(
        path: '/users/{id}',
        summary: 'Ver usuario',
        security: [['sanctum' => []]],
        tags: ['Usuarios'],
        parameters: [new OA\Parameter(name: 'id', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))],
        responses: [
            new OA\Response(response: 200, description: 'Detalle del usuario'),
            new OA\Response(response: 404, description: 'No encontrado'),
        ]
    )]
    public function show(User $user): JsonResponse
    {
        return $this->success($user->load('regional', 'roles'));
    }

    #[OA\Put(
        path: '/users/{id}',
        summary: 'Actualizar usuario',
        security: [['sanctum' => []]],
        tags: ['Usuarios'],
        parameters: [new OA\Parameter(name: 'id', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))],
        responses: [
            new OA\Response(response: 200, description: 'Usuario actualizado'),
        ]
    )]
    public function update(Request $request, User $user): JsonResponse
    {
        $data = $request->validate([
            'name' => 'sometimes|string|max:255',
            'email' => ['sometimes', 'email', Rule::unique('users')->ignore($user->id)],
            'password' => 'sometimes|string|min:8',
            'document_type' => 'nullable|string|in:CC,CE,TI,PA,NIT',
            'document_number' => 'nullable|string|max:20',
            'phone' => 'nullable|string|max:20',
            'regional_id' => 'nullable|exists:regionals,id',
            'is_active' => 'sometimes|boolean',
            'roles' => 'sometimes|array|min:1',
            'roles.*' => 'string|exists:roles,name',
        ]);

        if (isset($data['password'])) {
            $data['password'] = Hash::make($data['password']);
        }

        if (isset($data['roles'])) {
            $user->syncRoles($data['roles']);
            unset($data['roles']);
        }

        $user->update($data);

        return $this->success($user->load('regional', 'roles'));
    }

    #[OA\Delete(
        path: '/users/{id}',
        summary: 'Desactivar usuario',
        security: [['sanctum' => []]],
        tags: ['Usuarios'],
        parameters: [new OA\Parameter(name: 'id', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))],
        responses: [
            new OA\Response(response: 200, description: 'Usuario desactivado'),
        ]
    )]
    public function destroy(User $user): JsonResponse
    {
        $user->update(['is_active' => false]);

        return $this->noContent('Usuario desactivado.');
    }
}
