<?php

namespace App\Http\Controllers\Api\Patient;

use App\Http\Controllers\Controller;
use App\Models\Affiliate;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class PatientAuthController extends Controller
{
    /**
     * Register — validate document against affiliates table, create user with Paciente role.
     */
    public function register(Request $request): JsonResponse
    {
        $request->validate([
            'document_type' => 'required|in:CC,TI,CE,PA,RC',
            'document_number' => 'required|string|max:20',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:8|confirmed',
        ]);

        $affiliate = Affiliate::where('document_type', $request->document_type)
            ->where('document_number', $request->document_number)
            ->first();

        if (!$affiliate) {
            throw ValidationException::withMessages([
                'document_number' => ['No se encontró un afiliado con este documento. Verifica tus datos o contacta a tu EPS.'],
            ]);
        }

        if (User::where('affiliate_id', $affiliate->id)->exists()) {
            throw ValidationException::withMessages([
                'document_number' => ['Ya existe una cuenta registrada para este afiliado.'],
            ]);
        }

        $user = User::create([
            'name' => $affiliate->full_name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'document_type' => $affiliate->document_type,
            'document_number' => $affiliate->document_number,
            'phone' => $affiliate->phone,
            'regional_id' => $affiliate->regional_id,
            'affiliate_id' => $affiliate->id,
            'is_active' => true,
        ]);

        $user->assignRole('Paciente');

        $token = $user->createToken('patient-portal')->plainTextToken;

        return $this->created([
            'token' => $token,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'roles' => $user->getRoleNames(),
                'permissions' => $user->getAllPermissions()->pluck('name'),
                'affiliate' => $affiliate->only(['id', 'first_name', 'last_name', 'document_type', 'document_number', 'eps_regime', 'category']),
            ],
        ], 'Registro exitoso. Bienvenido al Portal del Paciente.');
    }

    /**
     * Login for patients.
     */
    public function login(Request $request): JsonResponse
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Las credenciales proporcionadas son incorrectas.'],
            ]);
        }

        if (!$user->hasRole('Paciente')) {
            throw ValidationException::withMessages([
                'email' => ['Esta cuenta no tiene acceso al portal del paciente.'],
            ]);
        }

        if (!$user->is_active) {
            throw ValidationException::withMessages([
                'email' => ['Tu cuenta está desactivada. Contacta a tu EPS.'],
            ]);
        }

        $token = $user->createToken('patient-portal')->plainTextToken;
        $affiliate = Affiliate::find($user->affiliate_id);

        return $this->success([
            'token' => $token,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'roles' => $user->getRoleNames(),
                'permissions' => $user->getAllPermissions()->pluck('name'),
                'affiliate' => $affiliate?->only(['id', 'first_name', 'last_name', 'document_type', 'document_number', 'eps_regime', 'category']),
            ],
        ], 'Login exitoso.');
    }

    /**
     * Current patient profile with full affiliate data.
     */
    public function me(Request $request): JsonResponse
    {
        $user = $request->user()->load('regional');
        $affiliate = Affiliate::find($user->affiliate_id);

        return $this->success([
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'roles' => $user->getRoleNames(),
                'permissions' => $user->getAllPermissions()->pluck('name'),
                'regional' => $user->regional,
            ],
            'affiliate' => $affiliate,
        ]);
    }
}
