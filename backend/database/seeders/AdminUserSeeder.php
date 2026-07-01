<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::firstOrCreate(
            ['email' => 'admin@nexusi360.com'],
            [
                'name' => 'Administrador NEXUS',
                'password' => Hash::make('Nexus2026!'),
                'document_type' => 'CC',
                'document_number' => '1000000000',
                'is_active' => true,
            ]
        );

        $admin->assignRole('Interventor');
    }
}
