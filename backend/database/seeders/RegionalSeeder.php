<?php

namespace Database\Seeders;

use App\Models\Regional;
use Illuminate\Database\Seeder;

class RegionalSeeder extends Seeder
{
    public function run(): void
    {
        $regionals = [
            ['name' => 'Bogotá', 'code' => 'BOG', 'department' => 'Cundinamarca'],
            ['name' => 'Medellín', 'code' => 'MED', 'department' => 'Antioquia'],
            ['name' => 'Cali', 'code' => 'CAL', 'department' => 'Valle del Cauca'],
            ['name' => 'Barranquilla', 'code' => 'BAQ', 'department' => 'Atlántico'],
            ['name' => 'Bucaramanga', 'code' => 'BUC', 'department' => 'Santander'],
            ['name' => 'Cartagena', 'code' => 'CTG', 'department' => 'Bolívar'],
            ['name' => 'Pereira', 'code' => 'PER', 'department' => 'Risaralda'],
            ['name' => 'Manizales', 'code' => 'MAN', 'department' => 'Caldas'],
        ];

        foreach ($regionals as $regional) {
            Regional::firstOrCreate(['code' => $regional['code']], $regional);
        }
    }
}
