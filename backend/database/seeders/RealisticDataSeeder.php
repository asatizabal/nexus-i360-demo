<?php

namespace Database\Seeders;

use App\Models\Affiliate;
use App\Models\Appointment;
use App\Models\AuditLog;
use App\Models\Authorization;
use App\Models\CaseFollowUp;
use App\Models\CaseRecord;
use App\Models\Dispensation;
use App\Models\Payout;
use App\Models\Pqrd;
use App\Models\Provider;
use App\Models\ProviderInvoice;
use App\Models\Regional;
use App\Models\Transaction;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class RealisticDataSeeder extends Seeder
{
    private string $password;
    private array $regionals;
    private array $users;
    private array $providers;
    private array $affiliates;
    private array $authorizations;

    public function run(): void
    {
        $this->password = Hash::make('Nexus2026!');
        $this->regionals = Regional::all()->keyBy('code')->toArray();

        $this->seedUsers();
        $this->seedProviders();
        $this->seedAffiliates();
        $this->seedAuthorizations();
        $this->seedDispensations();
        $this->seedTransactions();
        $this->seedPayouts();
        $this->seedPqrds();
        $this->seedAppointments();
        $this->seedCases();
        $this->seedAuditLogs();
        $this->seedProviderPortal();

        $this->command->info('Datos realistas del sector salud colombiano cargados correctamente.');
    }

    // ──────────────────────────────────────────────────
    // 1. USUARIOS (20)
    // ──────────────────────────────────────────────────
    private function seedUsers(): void
    {
        $usersData = [
            // PMO (2)
            ['name' => 'María González Restrepo', 'email' => 'maria.gonzalez@nuevaeps.com.co', 'doc' => '1010234567', 'phone' => '3001234567', 'regional' => 'BOG', 'role' => 'PMO'],
            ['name' => 'Carlos Rodríguez Ospina', 'email' => 'carlos.rodriguez@nuevaeps.com.co', 'doc' => '1017856432', 'phone' => '3109876543', 'regional' => 'MED', 'role' => 'PMO'],
            // Director Regional (4)
            ['name' => 'Ana Lucía Vargas Díaz', 'email' => 'ana.vargas@nuevaeps.com.co', 'doc' => '1020345678', 'phone' => '3201234567', 'regional' => 'BOG', 'role' => 'Director Regional'],
            ['name' => 'Jhon Freddy Muñoz Ríos', 'email' => 'jhon.munoz@nuevaeps.com.co', 'doc' => '1037654321', 'phone' => '3157654321', 'regional' => 'MED', 'role' => 'Director Regional'],
            ['name' => 'Paola Andrea Caicedo Luna', 'email' => 'paola.caicedo@nuevaeps.com.co', 'doc' => '1143567890', 'phone' => '3183456789', 'regional' => 'CAL', 'role' => 'Director Regional'],
            ['name' => 'Roberto Herrera Jiménez', 'email' => 'roberto.herrera@nuevaeps.com.co', 'doc' => '1045678901', 'phone' => '3004567890', 'regional' => 'BAQ', 'role' => 'Director Regional'],
            // Gestor de Caso (6)
            ['name' => 'Laura Camila Torres Peña', 'email' => 'laura.torres@nuevaeps.com.co', 'doc' => '1022345678', 'phone' => '3112345678', 'regional' => 'BOG', 'role' => 'Gestor de Caso'],
            ['name' => 'Sebastián Gómez Arias', 'email' => 'sebastian.gomez@nuevaeps.com.co', 'doc' => '1038765432', 'phone' => '3148765432', 'regional' => 'MED', 'role' => 'Gestor de Caso'],
            ['name' => 'Valentina Ospina Mejía', 'email' => 'valentina.ospina@nuevaeps.com.co', 'doc' => '1144567890', 'phone' => '3174567890', 'regional' => 'CAL', 'role' => 'Gestor de Caso'],
            ['name' => 'Andrés Felipe Duque Castro', 'email' => 'andres.duque@nuevaeps.com.co', 'doc' => '1098765432', 'phone' => '3208765432', 'regional' => 'BUC', 'role' => 'Gestor de Caso'],
            ['name' => 'Diana Marcela Parra Soto', 'email' => 'diana.parra@nuevaeps.com.co', 'doc' => '1046789012', 'phone' => '3006789012', 'regional' => 'BAQ', 'role' => 'Gestor de Caso'],
            ['name' => 'Camilo Andrés Ríos Bedoya', 'email' => 'camilo.rios@nuevaeps.com.co', 'doc' => '1087654321', 'phone' => '3127654321', 'regional' => 'CTG', 'role' => 'Gestor de Caso'],
            // Auditor (2)
            ['name' => 'Gloria Patricia Ramírez Vélez', 'email' => 'gloria.ramirez@nuevaeps.com.co', 'doc' => '1023456789', 'phone' => '3163456789', 'regional' => 'BOG', 'role' => 'Auditor'],
            ['name' => 'Fernando José López Sánchez', 'email' => 'fernando.lopez@nuevaeps.com.co', 'doc' => '1145678901', 'phone' => '3195678901', 'regional' => 'CAL', 'role' => 'Auditor'],
            // Analista (3)
            ['name' => 'Natalia Andrea Martínez Ruiz', 'email' => 'natalia.martinez@nuevaeps.com.co', 'doc' => '1024567890', 'phone' => '3024567890', 'regional' => 'BOG', 'role' => 'Analista'],
            ['name' => 'Daniel Esteban García Cano', 'email' => 'daniel.garcia@nuevaeps.com.co', 'doc' => '1039876543', 'phone' => '3099876543', 'regional' => 'MED', 'role' => 'Analista'],
            ['name' => 'Sofía Alejandra Ruiz Téllez', 'email' => 'sofia.ruiz@nuevaeps.com.co', 'doc' => '1047890123', 'phone' => '3177890123', 'regional' => 'BAQ', 'role' => 'Analista'],
            // IPS (3)
            ['name' => 'Usuario Clínica del Country', 'email' => 'usuario@clinicadelcountry.com', 'doc' => '8600155361', 'phone' => '6012819111', 'regional' => 'BOG', 'role' => 'IPS'],
            ['name' => 'Usuario Fundación Valle del Lili', 'email' => 'usuario@valledellili.org', 'doc' => '8903315241', 'phone' => '6023319090', 'regional' => 'CAL', 'role' => 'IPS'],
            ['name' => 'Usuario FOSCAL', 'email' => 'usuario@foscal.com.co', 'doc' => '8040025981', 'phone' => '6076386868', 'regional' => 'BUC', 'role' => 'IPS'],
        ];

        foreach ($usersData as $data) {
            $user = User::firstOrCreate(
                ['email' => $data['email']],
                [
                    'name' => $data['name'],
                    'password' => $this->password,
                    'document_type' => 'CC',
                    'document_number' => $data['doc'],
                    'phone' => $data['phone'],
                    'regional_id' => $this->regionals[$data['regional']]['id'] ?? null,
                    'is_active' => true,
                ]
            );
            $user->assignRole($data['role']);
        }

        $this->users = User::all()->toArray();
        $this->command->info('  ✓ 20 usuarios creados (6 roles)');
    }

    // ──────────────────────────────────────────────────
    // 2. PRESTADORES IPS (25) — NITs públicos REPS
    // ──────────────────────────────────────────────────
    private function seedProviders(): void
    {
        $providersData = [
            // Bogotá — Alta complejidad
            ['name' => 'Clínica del Country', 'nit' => '860015536-1', 'regional' => 'BOG', 'email' => 'contacto@clinicadelcountry.com', 'phone' => '6012819111', 'type' => 'clínica', 'city' => 'Bogotá', 'bank' => 'Bancolombia', 'account' => '001-234567-00'],
            ['name' => 'Hospital Universitario San Ignacio', 'nit' => '860013704-1', 'regional' => 'BOG', 'email' => 'contacto@husi.org.co', 'phone' => '6015946161', 'type' => 'hospital', 'city' => 'Bogotá', 'bank' => 'Banco de Bogotá', 'account' => '002-345678-00'],
            ['name' => 'Fundación Santa Fe de Bogotá', 'nit' => '860037950-1', 'regional' => 'BOG', 'email' => 'contacto@fsfb.org.co', 'phone' => '6016030303', 'type' => 'hospital', 'city' => 'Bogotá', 'bank' => 'Davivienda', 'account' => '003-456789-00'],
            ['name' => 'Clínica de Marly', 'nit' => '860015888-1', 'regional' => 'BOG', 'email' => 'contacto@marly.com.co', 'phone' => '6013436600', 'type' => 'clínica', 'city' => 'Bogotá', 'bank' => 'BBVA', 'account' => '004-567890-00'],
            ['name' => 'Fundación Cardioinfantil', 'nit' => '860013779-1', 'regional' => 'BOG', 'email' => 'contacto@cardioinfantil.org', 'phone' => '6016672727', 'type' => 'hospital', 'city' => 'Bogotá', 'bank' => 'Bancolombia', 'account' => '005-678901-00'],
            // Medellín — Alta complejidad
            ['name' => 'Clínica Las Américas', 'nit' => '811007229-1', 'regional' => 'MED', 'email' => 'contacto@lasamericas.com.co', 'phone' => '6043421010', 'type' => 'clínica', 'city' => 'Medellín', 'bank' => 'Bancolombia', 'account' => '006-789012-00'],
            ['name' => 'Hospital Pablo Tobón Uribe', 'nit' => '890901826-1', 'regional' => 'MED', 'email' => 'contacto@hptu.org.co', 'phone' => '6044459000', 'type' => 'hospital', 'city' => 'Medellín', 'bank' => 'Banco de Bogotá', 'account' => '007-890123-00'],
            ['name' => 'Clínica CES', 'nit' => '890907254-1', 'regional' => 'MED', 'email' => 'contacto@clinicaces.edu.co', 'phone' => '6042688585', 'type' => 'clínica', 'city' => 'Medellín', 'bank' => 'Davivienda', 'account' => '008-901234-00'],
            // Cali — Alta complejidad
            ['name' => 'Fundación Valle del Lili', 'nit' => '890331524-1', 'regional' => 'CAL', 'email' => 'contacto@valledellili.org', 'phone' => '6023319090', 'type' => 'hospital', 'city' => 'Cali', 'bank' => 'Bancolombia', 'account' => '009-012345-00'],
            ['name' => 'Clínica Imbanaco', 'nit' => '890301430-1', 'regional' => 'CAL', 'email' => 'contacto@imbanaco.com', 'phone' => '6026821000', 'type' => 'clínica', 'city' => 'Cali', 'bank' => 'BBVA', 'account' => '010-123456-00'],
            ['name' => 'Centro Médico Imbanaco', 'nit' => '891380054-1', 'regional' => 'CAL', 'email' => 'contacto@centroimbanaco.com', 'phone' => '6026821500', 'type' => 'centro_medico', 'city' => 'Cali', 'bank' => 'Banco de Occidente', 'account' => '011-234567-00'],
            // Barranquilla
            ['name' => 'Clínica del Caribe', 'nit' => '806007923-1', 'regional' => 'BAQ', 'email' => 'contacto@clinicadelcaribe.com', 'phone' => '6053309999', 'type' => 'clínica', 'city' => 'Barranquilla', 'bank' => 'Bancolombia', 'account' => '012-345678-00'],
            ['name' => 'Clínica General del Norte', 'nit' => '890102140-1', 'regional' => 'BAQ', 'email' => 'contacto@cgdelnorte.com', 'phone' => '6053698100', 'type' => 'clínica', 'city' => 'Barranquilla', 'bank' => 'Davivienda', 'account' => '013-456789-00'],
            // Bucaramanga
            ['name' => 'FOSCAL Internacional', 'nit' => '804002598-1', 'regional' => 'BUC', 'email' => 'contacto@foscal.com.co', 'phone' => '6076386868', 'type' => 'hospital', 'city' => 'Bucaramanga', 'bank' => 'Banco de Bogotá', 'account' => '014-567890-00'],
            ['name' => 'Clínica Chicamocha', 'nit' => '890201578-1', 'regional' => 'BUC', 'email' => 'contacto@chicamocha.com', 'phone' => '6076324949', 'type' => 'clínica', 'city' => 'Bucaramanga', 'bank' => 'BBVA', 'account' => '015-678901-00'],
            // Cartagena
            ['name' => 'Gestión Salud S.A.S', 'nit' => '900196347-1', 'regional' => 'CTG', 'email' => 'contacto@gestionsalud.com', 'phone' => '6056935555', 'type' => 'ips_basica', 'city' => 'Cartagena', 'bank' => 'Bancolombia', 'account' => '016-789012-00'],
            ['name' => 'Clínica Madre Bernarda', 'nit' => '806006753-1', 'regional' => 'CTG', 'email' => 'contacto@madrebernarda.com', 'phone' => '6056562222', 'type' => 'clínica', 'city' => 'Cartagena', 'bank' => 'Davivienda', 'account' => '017-890123-00'],
            // Pereira
            ['name' => 'Clínica Los Rosales', 'nit' => '891408586-1', 'regional' => 'PER', 'email' => 'contacto@losrosales.com', 'phone' => '6063350000', 'type' => 'clínica', 'city' => 'Pereira', 'bank' => 'Banco de Bogotá', 'account' => '018-901234-00'],
            ['name' => 'Hospital Universitario San Jorge', 'nit' => '891480000-1', 'regional' => 'PER', 'email' => 'contacto@husj.gov.co', 'phone' => '6063214200', 'type' => 'hospital', 'city' => 'Pereira', 'bank' => 'Bancolombia', 'account' => '019-012345-00'],
            // Manizales
            ['name' => 'SES Hospital de Caldas', 'nit' => '890801099-1', 'regional' => 'MAN', 'email' => 'contacto@ses.com.co', 'phone' => '6068872727', 'type' => 'hospital', 'city' => 'Manizales', 'bank' => 'Davivienda', 'account' => '020-123456-00'],
            // Farmacias
            ['name' => 'Audifarma S.A.', 'nit' => '816001182-1', 'regional' => 'PER', 'email' => 'contacto@audifarma.com.co', 'phone' => '6063156060', 'type' => 'farmacia', 'city' => 'Pereira', 'bank' => 'Bancolombia', 'account' => '021-234567-00'],
            ['name' => 'Cruz Verde S.A.S', 'nit' => '900150870-1', 'regional' => 'BOG', 'email' => 'contacto@cruzverde.com.co', 'phone' => '6014055050', 'type' => 'farmacia', 'city' => 'Bogotá', 'bank' => 'BBVA', 'account' => '022-345678-00'],
            ['name' => 'Droguería Colsubsidio', 'nit' => '860007336-1', 'regional' => 'BOG', 'email' => 'contacto@colsubsidio.com', 'phone' => '6017450707', 'type' => 'farmacia', 'city' => 'Bogotá', 'bank' => 'Banco de Bogotá', 'account' => '023-456789-00'],
            // Laboratorios / Diagnóstico
            ['name' => 'Laboratorio Ángel', 'nit' => '860040094-1', 'regional' => 'BOG', 'email' => 'contacto@angel.com.co', 'phone' => '6012878700', 'type' => 'laboratorio', 'city' => 'Bogotá', 'bank' => 'Davivienda', 'account' => '024-567890-00'],
            ['name' => 'IDIME S.A.', 'nit' => '830016004-1', 'regional' => 'BOG', 'email' => 'contacto@idime.com.co', 'phone' => '6014381313', 'type' => 'laboratorio', 'city' => 'Bogotá', 'bank' => 'Bancolombia', 'account' => '025-678901-00'],
            // Helppiu SAS — Proveedor para pruebas reales Bre-B
            ['name' => 'Helppiu SAS', 'nit' => '901269920', 'regional' => 'BOG', 'email' => 'helppiubusiness@gmail.com', 'phone' => '3157164899', 'type' => 'fintech', 'city' => 'Bogotá', 'bank' => 'Bancolombia', 'account' => '026-789012-00'],
        ];

        $i = 0;
        foreach ($providersData as $data) {
            $i++;
            $isHelppiu = $data['nit'] === '901269920';
            Provider::firstOrCreate(
                ['nit' => $data['nit']],
                [
                    'name' => $data['name'],
                    'bre_b_key' => $isHelppiu ? '0092339034' : str_replace('-', '', $data['nit']),
                    'bre_b_type' => 'nit',
                    'type' => $data['type'],
                    'city' => $data['city'],
                    'bank_name' => $data['bank'],
                    'bank_account_number' => $data['account'],
                    'contact_email' => $data['email'],
                    'contact_phone' => $data['phone'],
                    'regional_id' => $this->regionals[$data['regional']]['id'] ?? null,
                    'is_active' => true,
                    'kyc_verified' => $isHelppiu || $i <= 20,
                ]
            );
        }

        $this->providers = Provider::all()->toArray();
        $this->command->info('  ✓ 26 prestadores IPS creados (NITs reales REPS + Helppiu SAS)');
    }

    // ──────────────────────────────────────────────────
    // 3. AFILIADOS FICTICIOS (50)
    // ──────────────────────────────────────────────────
    private function seedAffiliates(): void
    {
        $firstNames = ['Juan', 'María', 'Carlos', 'Ana', 'Pedro', 'Luisa', 'Jorge', 'Claudia', 'Andrés', 'Sandra',
            'Diego', 'Patricia', 'Miguel', 'Luz', 'Daniel', 'Gloria', 'Fernando', 'Martha', 'Ricardo', 'Esperanza',
            'Óscar', 'Amparo', 'Fabián', 'Rocío', 'Héctor', 'Adriana', 'Mauricio', 'Cecilia', 'Gustavo', 'Yaneth',
            'Álvaro', 'Myriam', 'Édgar', 'Blanca', 'Julio', 'Rosa', 'Ernesto', 'Teresa', 'Ramón', 'Beatriz',
            'Alfonso', 'Margarita', 'Iván', 'Olga', 'Gonzalo', 'Stella', 'Jaime', 'Nelly', 'Enrique', 'Consuelo'];

        $lastNames = ['Pérez García', 'López Martínez', 'Rodríguez Sánchez', 'Gómez Torres', 'Hernández Díaz',
            'Martínez Ruiz', 'Díaz Moreno', 'García Jiménez', 'Torres Vargas', 'Sánchez Rojas',
            'Ramírez Castillo', 'Morales Ortiz', 'Vargas Mendoza', 'Castro Herrera', 'Ortiz Guzmán',
            'Guzmán Ríos', 'Herrera Peña', 'Mendoza Aguilar', 'Ríos Navarro', 'Peña Cruz',
            'Navarro Silva', 'Cruz Delgado', 'Silva Romero', 'Delgado Mora', 'Romero Suárez',
            'Mora Valencia', 'Suárez Ospina', 'Valencia Restrepo', 'Ospina Mejía', 'Restrepo Cardona',
            'Mejía Duque', 'Cardona Giraldo', 'Duque Echavarría', 'Giraldo Arango', 'Arango Zapata',
            'Zapata Londoño', 'Londoño Castaño', 'Castaño Bedoya', 'Bedoya Montoya', 'Montoya Botero',
            'Botero Patiño', 'Patiño Salazar', 'Salazar Henao', 'Henao Correa', 'Correa Jaramillo',
            'Jaramillo Alzate', 'Alzate Ochoa', 'Ochoa Monsalve', 'Monsalve Aguirre', 'Aguirre Flórez'];

        $cities = ['Bogotá', 'Medellín', 'Cali', 'Barranquilla', 'Bucaramanga', 'Cartagena', 'Pereira', 'Manizales', 'Bogotá', 'Medellín'];
        $depts = ['Cundinamarca', 'Antioquia', 'Valle del Cauca', 'Atlántico', 'Santander', 'Bolívar', 'Risaralda', 'Caldas', 'Cundinamarca', 'Antioquia'];
        $regKeys = array_keys($this->regionals);

        $this->affiliates = [];
        for ($i = 0; $i < 50; $i++) {
            $fn = $firstNames[$i];
            $ln = $lastNames[$i];
            $doc = (string)(1000000001 + ($i * 234567) % 99999999);
            $gender = $i % 2 === 0 ? 'M' : 'F';
            $regime = $i % 3 === 0 ? 'subsidiado' : 'contributivo';
            $cats = ['A', 'B', 'C'];

            Affiliate::firstOrCreate(
                ['document_number' => $doc],
                [
                    'document_type' => 'CC',
                    'first_name' => $fn,
                    'last_name' => $ln,
                    'birth_date' => now()->subYears(rand(18, 75))->subDays(rand(0, 365))->toDateString(),
                    'gender' => $gender,
                    'phone' => '3' . rand(0, 2) . rand(0, 9) . rand(1000000, 9999999),
                    'email' => strtolower(str_replace(['á','é','í','ó','ú','Á','É','Í','Ó','Ú','Ó','ñ','Ñ'], ['a','e','i','o','u','a','e','i','o','u','o','n','n'], $fn)) . '.' . strtolower(explode(' ', str_replace(['á','é','í','ó','ú','Á','É','Í','Ó','Ú','ñ','Ñ'], ['a','e','i','o','u','a','e','i','o','u','n','n'], $ln))[0]) . '@gmail.com',
                    'address' => 'Calle ' . rand(1, 170) . ' # ' . rand(1, 99) . '-' . rand(1, 99),
                    'city' => $cities[$i % count($cities)],
                    'department' => $depts[$i % count($depts)],
                    'eps_regime' => $regime,
                    'category' => $cats[$i % 3],
                    'regional_id' => $this->regionals[$regKeys[$i % count($regKeys)]]['id'] ?? null,
                    'is_active' => true,
                ]
            );

            $this->affiliates[] = [
                'id' => 'AF' . str_pad($i + 1, 6, '0', STR_PAD_LEFT),
                'name' => $fn . ' ' . $ln,
                'document' => $doc,
            ];
        }

        $this->command->info('  ✓ 50 afiliados creados (datos realistas colombianos)');
    }

    // ──────────────────────────────────────────────────
    // 4. AUTORIZACIONES MÉDICAS (80) — CIE-10 Colombia
    // ──────────────────────────────────────────────────
    private function seedAuthorizations(): void
    {
        $diagnoses = [
            ['code' => 'I10', 'desc' => 'Hipertensión esencial (primaria)', 'types' => ['consulta', 'medicamento']],
            ['code' => 'E11', 'desc' => 'Diabetes mellitus tipo 2', 'types' => ['consulta', 'medicamento', 'laboratorio']],
            ['code' => 'M54', 'desc' => 'Dorsalgia', 'types' => ['consulta', 'procedimiento']],
            ['code' => 'J06', 'desc' => 'Infección aguda de las vías respiratorias superiores', 'types' => ['consulta', 'medicamento']],
            ['code' => 'K21', 'desc' => 'Enfermedad por reflujo gastroesofágico', 'types' => ['consulta', 'medicamento']],
            ['code' => 'N39', 'desc' => 'Infección de vías urinarias, sitio no especificado', 'types' => ['laboratorio', 'medicamento']],
            ['code' => 'F32', 'desc' => 'Episodio depresivo', 'types' => ['consulta', 'medicamento']],
            ['code' => 'J45', 'desc' => 'Asma', 'types' => ['consulta', 'medicamento']],
            ['code' => 'E78', 'desc' => 'Trastornos del metabolismo de las lipoproteínas', 'types' => ['laboratorio', 'medicamento']],
            ['code' => 'Z34', 'desc' => 'Supervisión de embarazo normal', 'types' => ['consulta', 'laboratorio', 'procedimiento']],
            ['code' => 'C50', 'desc' => 'Tumor maligno de la mama', 'types' => ['procedimiento', 'hospitalizacion']],
            ['code' => 'I25', 'desc' => 'Cardiopatía isquémica crónica', 'types' => ['procedimiento', 'hospitalizacion']],
            ['code' => 'N18', 'desc' => 'Enfermedad renal crónica', 'types' => ['procedimiento', 'laboratorio']],
            ['code' => 'S72', 'desc' => 'Fractura de fémur', 'types' => ['hospitalizacion', 'procedimiento']],
            ['code' => 'O80', 'desc' => 'Parto único espontáneo', 'types' => ['hospitalizacion']],
        ];

        $services = [
            'consulta' => ['Consulta medicina general', 'Consulta medicina especializada', 'Consulta de control', 'Consulta prioritaria', 'Teleconsulta'],
            'procedimiento' => ['Ecografía', 'Tomografía axial computarizada', 'Resonancia magnética', 'Endoscopia digestiva', 'Artroscopia', 'Biopsia'],
            'hospitalizacion' => ['Hospitalización en UCI', 'Hospitalización general', 'Cirugía programada', 'Hospitalización pediátrica'],
            'medicamento' => ['Entrega de medicamentos POS', 'Medicamento alto costo', 'Medicamento controlado'],
            'laboratorio' => ['Hemograma completo', 'Perfil lipídico', 'Glucemia basal', 'Uroanálisis', 'TSH y T4 libre', 'Creatinina sérica'],
        ];

        $statuses = ['approved', 'approved', 'approved', 'pending', 'pending', 'denied', 'expired', 'cancelled'];
        $gestores = User::role('Gestor de Caso')->pluck('id')->toArray();
        $admin = User::where('email', 'admin@nexusi360.com')->first()->id;

        for ($i = 0; $i < 80; $i++) {
            $diag = $diagnoses[$i % count($diagnoses)];
            $type = $diag['types'][array_rand($diag['types'])];
            $service = $services[$type][array_rand($services[$type])];
            $affiliate = $this->affiliates[$i % count($this->affiliates)];
            $provider = $this->providers[array_rand($this->providers)];
            $status = $statuses[array_rand($statuses)];
            $createdAt = Carbon::now()->subDays(rand(1, 90));
            $creator = !empty($gestores) ? $gestores[array_rand($gestores)] : $admin;

            $auth = Authorization::create([
                'code' => 'AUT-' . strtoupper(Str::random(8)),
                'affiliate_id' => $affiliate['id'],
                'affiliate_name' => $affiliate['name'],
                'affiliate_document' => $affiliate['document'],
                'type' => $type,
                'service_description' => $service . ' — ' . $diag['desc'],
                'diagnosis_code' => $diag['code'],
                'diagnosis_description' => $diag['desc'],
                'provider_id' => $provider['id'],
                'status' => $status,
                'authorized_at' => $status === 'approved' ? $createdAt->copy()->addHours(rand(2, 48)) : null,
                'expires_at' => $createdAt->copy()->addDays(30),
                'notes' => $this->generateAuthNote($status, $diag['desc']),
                'created_by' => $creator,
                'created_at' => $createdAt,
                'updated_at' => $createdAt->copy()->addHours(rand(1, 72)),
            ]);

            $this->authorizations[] = $auth->toArray();
        }

        $this->command->info('  ✓ 80 autorizaciones médicas (15 diagnósticos CIE-10)');
    }

    // ──────────────────────────────────────────────────
    // 5. DISPENSACIONES DE MEDICAMENTOS (50)
    // ──────────────────────────────────────────────────
    private function seedDispensations(): void
    {
        $medications = [
            ['name' => 'Losartán 50mg tableta', 'code' => 'C09CA01'],
            ['name' => 'Metformina 850mg tableta', 'code' => 'A10BA02'],
            ['name' => 'Acetaminofén 500mg tableta', 'code' => 'N02BE01'],
            ['name' => 'Omeprazol 20mg cápsula', 'code' => 'A02BC01'],
            ['name' => 'Atorvastatina 20mg tableta', 'code' => 'C10AA05'],
            ['name' => 'Fluoxetina 20mg cápsula', 'code' => 'N06AB03'],
            ['name' => 'Salbutamol 100mcg inhalador', 'code' => 'R03AC02'],
            ['name' => 'Enalapril 20mg tableta', 'code' => 'C09AA02'],
            ['name' => 'Ibuprofeno 400mg tableta', 'code' => 'M01AE01'],
            ['name' => 'Amoxicilina 500mg cápsula', 'code' => 'J01CA04'],
            ['name' => 'Ciprofloxacino 500mg tableta', 'code' => 'J01MA02'],
            ['name' => 'Insulina NPH 100UI/ml', 'code' => 'A10AC01'],
            ['name' => 'Levotiroxina 50mcg tableta', 'code' => 'H03AA01'],
            ['name' => 'Amlodipino 5mg tableta', 'code' => 'C08CA01'],
            ['name' => 'Ácido fólico 1mg tableta', 'code' => 'B03BB01'],
        ];

        $statuses = ['dispensed', 'dispensed', 'dispensed', 'pending', 'pending', 'cancelled'];
        $quantities = [30, 30, 60, 60, 90];
        $farmacias = Provider::whereIn('nit', ['816001182-1', '900150870-1', '860007336-1'])->pluck('id')->toArray();
        $gestores = User::role('Gestor de Caso')->pluck('id')->toArray();
        $admin = User::where('email', 'admin@nexusi360.com')->first()->id;

        $authsForDisp = collect($this->authorizations)
            ->whereIn('type', ['medicamento'])
            ->values();

        for ($i = 0; $i < 50; $i++) {
            $med = $medications[$i % count($medications)];
            $status = $statuses[array_rand($statuses)];
            $affiliate = $this->affiliates[$i % count($this->affiliates)];
            $providerId = !empty($farmacias) ? $farmacias[array_rand($farmacias)] : $this->providers[array_rand($this->providers)]['id'];
            $authId = $authsForDisp->isNotEmpty() ? $authsForDisp->random()['id'] : null;
            $createdAt = Carbon::now()->subDays(rand(1, 60));
            $creator = !empty($gestores) ? $gestores[array_rand($gestores)] : $admin;

            Dispensation::create([
                'authorization_id' => $authId,
                'affiliate_id' => $affiliate['id'],
                'medication_name' => $med['name'],
                'medication_code' => $med['code'],
                'quantity' => $quantities[array_rand($quantities)],
                'provider_id' => $providerId,
                'status' => $status,
                'dispensed_at' => $status === 'dispensed' ? $createdAt->copy()->addHours(rand(1, 24)) : null,
                'transaction_id' => null,
                'notes' => $status === 'dispensed' ? 'Entregado al afiliado en punto de dispensación' : ($status === 'cancelled' ? 'Cancelado por prescriptor' : 'Pendiente de dispensación'),
                'created_by' => $creator,
                'created_at' => $createdAt,
                'updated_at' => $createdAt,
            ]);
        }

        $this->command->info('  ✓ 50 dispensaciones de medicamentos POS');
    }

    // ──────────────────────────────────────────────────
    // 6. TRANSACCIONES PAY-IN (60) — Copagos reales
    // ──────────────────────────────────────────────────
    private function seedTransactions(): void
    {
        $copagos = [
            // Categoría A (1-2 SMLV): Consulta $2.500, Examen $2.700, Hospitalización $11.800
            ['type' => 'copago', 'desc' => 'Copago consulta medicina general - Cat A', 'min' => 2500, 'max' => 2500],
            ['type' => 'copago', 'desc' => 'Copago consulta especialista - Cat A', 'min' => 2500, 'max' => 5000],
            ['type' => 'copago', 'desc' => 'Copago examen diagnóstico - Cat A', 'min' => 2700, 'max' => 2700],
            ['type' => 'copago', 'desc' => 'Copago hospitalización - Cat A', 'min' => 11800, 'max' => 11800],
            // Categoría B (2-5 SMLV): Consulta $10.300, Hospitalización $47.000
            ['type' => 'copago', 'desc' => 'Copago consulta medicina general - Cat B', 'min' => 10300, 'max' => 10300],
            ['type' => 'copago', 'desc' => 'Copago consulta especialista - Cat B', 'min' => 10300, 'max' => 20600],
            ['type' => 'copago', 'desc' => 'Copago examen diagnóstico - Cat B', 'min' => 12300, 'max' => 12300],
            ['type' => 'copago', 'desc' => 'Copago hospitalización - Cat B', 'min' => 47000, 'max' => 47000],
            // Categoría C (>5 SMLV): Consulta $20.600, Hospitalización $94.100
            ['type' => 'copago', 'desc' => 'Copago consulta especialista - Cat C', 'min' => 20600, 'max' => 41200],
            ['type' => 'copago', 'desc' => 'Copago hospitalización - Cat C', 'min' => 94100, 'max' => 125400],
            // Medicamentos
            ['type' => 'medicamento', 'desc' => 'Cuota moderadora medicamentos POS', 'min' => 800, 'max' => 3200],
            ['type' => 'medicamento', 'desc' => 'Cuota moderadora medicamentos especializados', 'min' => 5000, 'max' => 45000],
        ];

        $txStatuses = ['approved', 'approved', 'approved', 'pending', 'declined', 'expired'];
        $gestores = User::role('Gestor de Caso')->pluck('id')->toArray();
        $admin = User::where('email', 'admin@nexusi360.com')->first()->id;

        for ($i = 0; $i < 60; $i++) {
            $cop = $copagos[$i % count($copagos)];
            $status = $txStatuses[array_rand($txStatuses)];
            $amount = rand($cop['min'], $cop['max']);
            $amount = round($amount / 100) * 100; // Redondear a centenas
            $createdAt = Carbon::now()->subDays(rand(1, 90));
            $affiliate = $this->affiliates[$i % count($this->affiliates)];
            $creator = !empty($gestores) ? $gestores[array_rand($gestores)] : $admin;

            Transaction::create([
                'reference' => 'NEXUS-' . strtoupper(Str::random(12)),
                'helppiu_session_id' => 'ses_' . Str::random(24),
                'type' => $cop['type'],
                'status' => $status,
                'amount' => $amount,
                'currency' => 'COP',
                'description' => $cop['desc'] . ' — ' . $affiliate['name'],
                'affiliate_id' => $affiliate['id'],
                'affiliate_name' => $affiliate['name'],
                'affiliate_document' => $affiliate['document'],
                'authorization_number' => 'AUT-' . strtoupper(Str::random(8)),
                'payment_method' => $status === 'approved' ? 'PSE' : null,
                'helppiu_response' => $status === 'approved' ? [
                    'status' => 'approved',
                    'payment_method' => 'PSE',
                    'paid_at' => $createdAt->toIso8601String(),
                ] : null,
                'webhook_received_at' => in_array($status, ['approved', 'expired']) ? $createdAt->copy()->addMinutes(rand(1, 30)) : null,
                'created_by' => $creator,
                'created_at' => $createdAt,
                'updated_at' => $createdAt,
            ]);
        }

        $this->command->info('  ✓ 60 transacciones pay-in (copagos categorías A/B/C)');
    }

    // ──────────────────────────────────────────────────
    // 7. PAYOUTS BRE-B (30) — Dispersiones a IPS
    // ──────────────────────────────────────────────────
    private function seedPayouts(): void
    {
        $concepts = [
            'Pago mensual servicios médicos',
            'Pago consultas especializadas',
            'Pago procedimientos quirúrgicos',
            'Pago hospitalización',
            'Pago medicamentos dispensados',
            'Pago servicios de laboratorio',
            'Pago servicios de imágenes diagnósticas',
            'Pago servicios de urgencias',
        ];

        $payStatuses = ['approved', 'approved', 'approved', 'approved', 'pending', 'processing', 'declined'];
        $admin = User::where('email', 'admin@nexusi360.com')->first()->id;
        $pmo = User::role('PMO')->pluck('id')->toArray();

        $kycProviders = collect($this->providers)->where('kyc_verified', true)->values();

        for ($i = 0; $i < 30; $i++) {
            $provider = $kycProviders[$i % $kycProviders->count()];
            $status = $payStatuses[array_rand($payStatuses)];
            $concept = $concepts[array_rand($concepts)];
            $createdAt = Carbon::now()->subDays(rand(1, 90));
            $creator = !empty($pmo) ? $pmo[array_rand($pmo)] : $admin;

            // Montos realistas: farmacias más bajo, hospitales más alto
            $isFarmacia = str_contains($provider['name'], 'Audifarma') || str_contains($provider['name'], 'Cruz Verde') || str_contains($provider['name'], 'Colsubsidio');
            $isLab = str_contains($provider['name'], 'Ángel') || str_contains($provider['name'], 'IDIME');

            if ($isFarmacia) {
                $amount = rand(200000, 3000000);
            } elseif ($isLab) {
                $amount = rand(150000, 2000000);
            } else {
                $amount = rand(500000, 15000000);
            }
            $amount = round($amount / 1000) * 1000; // Redondear a miles

            Payout::create([
                'reference' => 'PAYOUT-' . strtoupper(Str::random(12)),
                'helppiu_payout_id' => 'pay_' . Str::random(24),
                'provider_id' => $provider['id'],
                'amount' => $amount,
                'currency' => 'COP',
                'status' => $status,
                'bre_b_key' => $provider['bre_b_key'],
                'description' => $concept . ' — ' . $provider['name'] . ' — ' . $createdAt->format('M Y'),
                'helppiu_response' => $status === 'approved' ? [
                    'status' => 'completed',
                    'bre_b_reference' => 'BRB' . rand(100000, 999999),
                    'completed_at' => $createdAt->copy()->addMinutes(rand(5, 60))->toIso8601String(),
                ] : null,
                'webhook_received_at' => $status === 'approved' ? $createdAt->copy()->addMinutes(rand(5, 120)) : null,
                'created_by' => $creator,
                'created_at' => $createdAt,
                'updated_at' => $createdAt,
            ]);
        }

        $this->command->info('  ✓ 30 payouts Bre-B (dispersiones a IPS)');
    }

    // ──────────────────────────────────────────────────
    // 8. PQRD (40) — Quejas sector salud colombiano
    // ──────────────────────────────────────────────────
    private function seedPqrds(): void
    {
        $pqrds = [
            ['type' => 'peticion', 'cat' => 'Citas', 'subj' => 'Solicitud asignación cita con especialista en ortopedia', 'desc' => 'El afiliado lleva más de 20 días esperando la asignación de una cita con ortopedia para valoración de rodilla derecha. Solicita la asignación inmediata conforme a los tiempos máximos de espera.'],
            ['type' => 'peticion', 'cat' => 'Medicamentos', 'subj' => 'Solicitud entrega de medicamento de alto costo', 'desc' => 'El afiliado requiere la entrega de Adalimumab 40mg para tratamiento de artritis reumatoide. El medicamento fue autorizado pero no ha sido entregado. Solicita entrega inmediata.'],
            ['type' => 'peticion', 'cat' => 'Autorización', 'subj' => 'Solicitud autorización resonancia magnética lumbar', 'desc' => 'Se requiere autorización de resonancia magnética de columna lumbar por diagnóstico de hernia discal L4-L5. La orden médica fue emitida hace 15 días.'],
            ['type' => 'peticion', 'cat' => 'Traslado', 'subj' => 'Solicitud de traslado a otra EPS', 'desc' => 'El afiliado solicita certificación de antigüedad y documentos necesarios para realizar traslado a otra EPS según Decreto 3047 de 2013.'],
            ['type' => 'queja', 'cat' => 'Oportunidad', 'subj' => 'Demora superior a 15 días en autorización de procedimiento', 'desc' => 'Han transcurrido más de 15 días hábiles desde que se radicó la solicitud de autorización para colonoscopia y no se ha recibido respuesta. Esta demora vulnera los derechos del paciente.'],
            ['type' => 'queja', 'cat' => 'Oportunidad', 'subj' => 'Incumplimiento en tiempos de asignación de cita', 'desc' => 'La cita de medicina interna fue asignada para 45 días después de la solicitud, superando ampliamente los tiempos máximos establecidos por la Resolución 1604 de 2013.'],
            ['type' => 'queja', 'cat' => 'Atención', 'subj' => 'Mala atención en servicio de urgencias', 'desc' => 'El afiliado reporta que esperó más de 6 horas en el servicio de urgencias de la IPS asignada sin recibir atención médica. El personal de triage fue descortés.'],
            ['type' => 'queja', 'cat' => 'Atención', 'subj' => 'Negación de atención en centro de urgencias', 'desc' => 'La IPS se negó a atender al afiliado en urgencias argumentando que no tenía contrato vigente con la EPS. Esto constituye una barrera de acceso a los servicios de salud.'],
            ['type' => 'queja', 'cat' => 'Medicamentos', 'subj' => 'No entrega de medicamento incluido en el PBS', 'desc' => 'La farmacia reporta desabastecimiento de Losartán 50mg, medicamento incluido en el Plan de Beneficios en Salud. El afiliado lleva 10 días sin su medicamento para hipertensión.'],
            ['type' => 'queja', 'cat' => 'Medicamentos', 'subj' => 'Entrega parcial de medicamentos prescritos', 'desc' => 'De los 5 medicamentos prescritos para el control de diabetes e hipertensión, solo entregaron 3. Los faltantes son Metformina 850mg y Atorvastatina 20mg.'],
            ['type' => 'reclamo', 'cat' => 'Facturación', 'subj' => 'Cobro indebido de copago exento', 'desc' => 'Al afiliado le cobraron copago por una consulta de control prenatal que está exenta de copago según la normatividad vigente. Se solicita la devolución del dinero cobrado ($10.300).'],
            ['type' => 'reclamo', 'cat' => 'Facturación', 'subj' => 'Cobro de copago superior al establecido', 'desc' => 'La IPS cobró un copago de $35.000 por consulta de medicina general cuando el máximo para categoría A es $2.500. Se reclama la diferencia cobrada en exceso.'],
            ['type' => 'reclamo', 'cat' => 'Continuidad', 'subj' => 'Interrupción de tratamiento oncológico', 'desc' => 'La paciente con diagnóstico de cáncer de mama ha sido interrumpida en su tratamiento de quimioterapia por cambio de IPS tratante. Requiere continuidad inmediata del tratamiento.'],
            ['type' => 'reclamo', 'cat' => 'Continuidad', 'subj' => 'Cambio unilateral de medicamento sin autorización médica', 'desc' => 'Le cambiaron el medicamento Adalimumab por un biosimilar sin consultar al médico tratante. El paciente presenta reacción adversa al nuevo medicamento.'],
            ['type' => 'reclamo', 'cat' => 'Autorización', 'subj' => 'Negación de autorización para cirugía programada', 'desc' => 'Se negó la autorización de artroscopia de rodilla derecha argumentando que requiere tratamiento conservador previo, a pesar de que el ortopedista ha certificado la necesidad quirúrgica.'],
            ['type' => 'denuncia', 'cat' => 'Negación', 'subj' => 'Negación sistemática de servicios de salud', 'desc' => 'El afiliado reporta que en los últimos 3 meses le han sido negadas 4 solicitudes de autorización para estudios diagnósticos sin justificación médica clara.'],
            ['type' => 'denuncia', 'cat' => 'Negación', 'subj' => 'Negación de atención domiciliaria a paciente en cama', 'desc' => 'Paciente de 85 años postrado en cama solicita atención médica domiciliaria. La EPS ha negado el servicio argumentando que no aplica, a pesar de la condición del paciente.'],
            ['type' => 'denuncia', 'cat' => 'Discriminación', 'subj' => 'Trato discriminatorio en IPS asignada', 'desc' => 'El afiliado reporta trato discriminatorio en la IPS por su condición socioeconómica. Se le exigieron documentos adicionales que no son requeridos por la normatividad para acceder al servicio.'],
            ['type' => 'sugerencia', 'cat' => 'Mejora', 'subj' => 'Mejorar tiempos de respuesta en línea de atención', 'desc' => 'Se sugiere mejorar los tiempos de espera en la línea telefónica de atención al usuario. Actualmente el tiempo promedio de espera supera los 20 minutos.'],
            ['type' => 'sugerencia', 'cat' => 'Mejora', 'subj' => 'Implementar agendamiento de citas por aplicación móvil', 'desc' => 'Se sugiere implementar una aplicación móvil para el agendamiento de citas médicas que permita consultar disponibilidad en tiempo real y cancelar/reprogramar citas fácilmente.'],
            // Repetir variantes para llegar a 40
            ['type' => 'peticion', 'cat' => 'Citas', 'subj' => 'Solicitud de cita prioritaria con cardiología', 'desc' => 'Paciente con antecedente de infarto requiere cita prioritaria con cardiología para ajuste de tratamiento. El MIPRES indica urgencia en la valoración.'],
            ['type' => 'queja', 'cat' => 'Oportunidad', 'subj' => 'Demora en entrega de resultados de laboratorio', 'desc' => 'Los resultados del perfil lipídico y hemoglobina glicosilada solicitados hace 20 días no han sido entregados. El médico no puede ajustar tratamiento sin estos resultados.'],
            ['type' => 'reclamo', 'cat' => 'Autorización', 'subj' => 'Exigencia de documentos no contemplados en norma', 'desc' => 'Para autorizar un procedimiento quirúrgico están exigiendo carta de un comité médico que no está contemplada en la Resolución 1604. Esto genera una barrera administrativa.'],
            ['type' => 'peticion', 'cat' => 'Medicamentos', 'subj' => 'Solicitud de medicamento No PBS vía MIPRES', 'desc' => 'El médico prescribió medicamento no incluido en PBS a través de plataforma MIPRES. Se requiere la autorización y entrega del medicamento en un plazo no mayor a 5 días.'],
            ['type' => 'queja', 'cat' => 'Atención', 'subj' => 'Personal insuficiente en punto de atención', 'desc' => 'El punto de atención del centro comercial solo tiene una ventanilla habilitada generando tiempos de espera superiores a 2 horas para trámites administrativos.'],
            ['type' => 'reclamo', 'cat' => 'Continuidad', 'subj' => 'Suspensión de terapia física sin justificación', 'desc' => 'Se suspendieron las sesiones de fisioterapia al paciente sin haber completado el plan de rehabilitación de 20 sesiones. Solo se realizaron 8 sesiones.'],
            ['type' => 'denuncia', 'cat' => 'Negación', 'subj' => 'Negación de transporte para paciente con diálisis', 'desc' => 'Paciente renal crónico en hemodiálisis tres veces por semana no cuenta con servicio de transporte. La EPS ha negado el servicio a pesar de certificación de nefrólogo.'],
            ['type' => 'peticion', 'cat' => 'Autorización', 'subj' => 'Solicitud de segunda opinión médica', 'desc' => 'El afiliado solicita autorización para segunda opinión con otro especialista en oncología antes de iniciar tratamiento de quimioterapia.'],
            ['type' => 'queja', 'cat' => 'Medicamentos', 'subj' => 'Cambio de presentación de insulina sin aviso', 'desc' => 'La farmacia cambió la presentación de Insulina NPH plumas a viales sin consultar al médico tratante. El paciente diabético requiere capacitación para el nuevo dispositivo.'],
            ['type' => 'reclamo', 'cat' => 'Facturación', 'subj' => 'Cobro doble de copago por cita reprogramada', 'desc' => 'Se realizó cobro de copago en la cita original y nuevamente en la cita reprogramada por la IPS. Se solicita devolución del cobro duplicado.'],
            ['type' => 'peticion', 'cat' => 'Citas', 'subj' => 'Solicitud cita de odontología general', 'desc' => 'Afiliado requiere cita con odontología general para revisión y limpieza dental. Han pasado 35 días sin respuesta a la solicitud de cita.'],
            ['type' => 'queja', 'cat' => 'Oportunidad', 'subj' => 'Tiempo excesivo para autorización de resonancia', 'desc' => 'La autorización de resonancia magnética de rodilla derecha lleva 25 días hábiles pendiente. Supera con creces los 5 días de norma para autorizaciones.'],
            ['type' => 'peticion', 'cat' => 'Traslado', 'subj' => 'Información sobre portabilidad nacional', 'desc' => 'Afiliado que se mudará a otra ciudad solicita información y trámites necesarios para garantizar continuidad de atención bajo portabilidad nacional.'],
            ['type' => 'reclamo', 'cat' => 'Continuidad', 'subj' => 'No renovación de autorización de medicamento crónico', 'desc' => 'Paciente hipertenso no logra renovar autorización de Losartán y Amlodipino. La fórmula médica está vigente pero el sistema administrativo no permite el trámite.'],
            ['type' => 'denuncia', 'cat' => 'Negación', 'subj' => 'Negación de ambulancia para emergencia', 'desc' => 'En situación de emergencia médica por dolor torácico, la línea de atención indicó que no había ambulancias disponibles y recomendó ir por cuenta propia al hospital.'],
            ['type' => 'queja', 'cat' => 'Atención', 'subj' => 'Incumplimiento cita programada por ausencia de médico', 'desc' => 'Al llegar a la cita programada con endocrinología, le informaron que el médico no asistiría. No le reprogramaron y perdió el día laboral.'],
            ['type' => 'sugerencia', 'cat' => 'Mejora', 'subj' => 'Habilitar notificaciones SMS para recordatorio de citas', 'desc' => 'Se sugiere enviar recordatorios de citas médicas por SMS 24 horas antes para reducir la tasa de inasistencia.'],
            ['type' => 'sugerencia', 'cat' => 'Mejora', 'subj' => 'Crear canal de WhatsApp para trámites básicos', 'desc' => 'Se sugiere habilitar un chatbot por WhatsApp para consultar estado de autorizaciones, descargar certificados y agendar citas básicas.'],
            ['type' => 'peticion', 'cat' => 'Autorización', 'subj' => 'Solicitud prótesis de rodilla', 'desc' => 'Paciente de 72 años con artrosis severa de rodilla requiere autorización de reemplazo total. El ortopedista certifica indicación quirúrgica. Se solicita trámite prioritario.'],
            ['type' => 'queja', 'cat' => 'Oportunidad', 'subj' => 'Demora cirugía de cataratas', 'desc' => 'Paciente con diagnóstico de cataratas bilaterales lleva 4 meses esperando programación quirúrgica. La agudeza visual ha deteriorado significativamente.'],
        ];

        $priorities = ['media', 'media', 'media', 'alta', 'alta', 'critica', 'baja'];
        $pqrdStatuses = ['open', 'open', 'in_progress', 'in_progress', 'resolved', 'resolved', 'closed', 'escalated'];
        $gestores = User::role('Gestor de Caso')->pluck('id')->toArray();
        $admin = User::where('email', 'admin@nexusi360.com')->first()->id;

        for ($i = 0; $i < 40; $i++) {
            $p = $pqrds[$i % count($pqrds)];
            $priority = $priorities[array_rand($priorities)];
            $status = $pqrdStatuses[array_rand($pqrdStatuses)];
            $affiliate = $this->affiliates[$i % count($this->affiliates)];
            $regional = $this->regionals[array_keys($this->regionals)[$i % count($this->regionals)]];
            $createdAt = Carbon::now()->subDays(rand(1, 60));
            $creator = !empty($gestores) ? $gestores[array_rand($gestores)] : $admin;
            $assignee = !empty($gestores) ? $gestores[array_rand($gestores)] : null;

            Pqrd::create([
                'ticket_number' => 'PQRD-' . strtoupper(Str::random(8)),
                'type' => $p['type'],
                'category' => $p['cat'],
                'affiliate_id' => $affiliate['id'],
                'affiliate_name' => $affiliate['name'],
                'affiliate_document' => $affiliate['document'],
                'affiliate_email' => strtolower(str_replace(' ', '.', explode(' ', $affiliate['name'])[0])) . '.' . strtolower(explode(' ', $affiliate['name'])[1] ?? 'user') . '@gmail.com',
                'affiliate_phone' => '3' . rand(0, 2) . rand(0, 9) . rand(1000000, 9999999),
                'subject' => $p['subj'],
                'description' => $p['desc'],
                'priority' => $priority,
                'status' => $status,
                'regional_id' => $regional['id'],
                'assigned_to' => in_array($status, ['in_progress', 'resolved', 'closed', 'escalated']) ? $assignee : null,
                'resolution' => in_array($status, ['resolved', 'closed']) ? 'Se dio trámite a la solicitud del afiliado conforme a la normatividad vigente. Se verificó acceso efectivo al servicio.' : null,
                'resolved_at' => in_array($status, ['resolved', 'closed']) ? $createdAt->copy()->addDays(rand(3, 14)) : null,
                'due_at' => $createdAt->copy()->addWeekdays(15),
                'created_by' => $creator,
                'created_at' => $createdAt,
                'updated_at' => $createdAt,
            ]);
        }

        $this->command->info('  ✓ 40 PQRD (quejas típicas sector salud colombiano)');
    }

    // ──────────────────────────────────────────────────
    // 9. CITAS MÉDICAS (45) — Especialidades EPS
    // ──────────────────────────────────────────────────
    private function seedAppointments(): void
    {
        $specialties = [
            ['type' => 'consulta', 'spec' => 'Medicina General'],
            ['type' => 'consulta', 'spec' => 'Medicina Interna'],
            ['type' => 'consulta', 'spec' => 'Ginecología y Obstetricia'],
            ['type' => 'control', 'spec' => 'Ginecología y Obstetricia'],
            ['type' => 'consulta', 'spec' => 'Pediatría'],
            ['type' => 'control', 'spec' => 'Pediatría'],
            ['type' => 'consulta', 'spec' => 'Ortopedia y Traumatología'],
            ['type' => 'procedimiento', 'spec' => 'Ortopedia y Traumatología'],
            ['type' => 'consulta', 'spec' => 'Dermatología'],
            ['type' => 'consulta', 'spec' => 'Oftalmología'],
            ['type' => 'procedimiento', 'spec' => 'Oftalmología'],
            ['type' => 'consulta', 'spec' => 'Cardiología'],
            ['type' => 'control', 'spec' => 'Cardiología'],
            ['type' => 'consulta', 'spec' => 'Endocrinología'],
            ['type' => 'consulta', 'spec' => 'Neurología'],
            ['type' => 'consulta', 'spec' => 'Neumología'],
            ['type' => 'consulta', 'spec' => 'Urología'],
            ['type' => 'consulta', 'spec' => 'Gastroenterología'],
            ['type' => 'procedimiento', 'spec' => 'Odontología General'],
            ['type' => 'laboratorio', 'spec' => 'Laboratorio Clínico'],
            ['type' => 'procedimiento', 'spec' => 'Radiología e Imágenes'],
            ['type' => 'consulta', 'spec' => 'Psicología'],
            ['type' => 'procedimiento', 'spec' => 'Fisioterapia'],
            ['type' => 'consulta', 'spec' => 'Nutrición y Dietética'],
            ['type' => 'consulta', 'spec' => 'Psiquiatría'],
        ];

        $apptStatuses = ['completed', 'completed', 'completed', 'scheduled', 'scheduled', 'confirmed', 'cancelled', 'no_show'];
        $gestores = User::role('Gestor de Caso')->pluck('id')->toArray();
        $admin = User::where('email', 'admin@nexusi360.com')->first()->id;

        for ($i = 0; $i < 45; $i++) {
            $spec = $specialties[$i % count($specialties)];
            $status = $apptStatuses[array_rand($apptStatuses)];
            $affiliate = $this->affiliates[$i % count($this->affiliates)];
            $provider = $this->providers[array_rand($this->providers)];
            $creator = !empty($gestores) ? $gestores[array_rand($gestores)] : $admin;

            // Past dates for completed/cancelled/no_show, future for scheduled/confirmed
            if (in_array($status, ['completed', 'cancelled', 'no_show'])) {
                $scheduledAt = Carbon::now()->subDays(rand(1, 60))->setTime(rand(7, 17), rand(0, 1) * 30);
                $createdAt = $scheduledAt->copy()->subDays(rand(5, 30));
            } else {
                $scheduledAt = Carbon::now()->addDays(rand(1, 30))->setTime(rand(7, 17), rand(0, 1) * 30);
                $createdAt = Carbon::now()->subDays(rand(1, 15));
            }

            Appointment::create([
                'affiliate_id' => $affiliate['id'],
                'affiliate_name' => $affiliate['name'],
                'affiliate_document' => $affiliate['document'],
                'provider_id' => $provider['id'],
                'type' => $spec['type'],
                'specialty' => $spec['spec'],
                'scheduled_at' => $scheduledAt,
                'status' => $status,
                'notes' => $status === 'no_show' ? 'Afiliado no se presentó a la cita programada' : ($status === 'cancelled' ? 'Cita cancelada por el afiliado' : null),
                'created_by' => $creator,
                'created_at' => $createdAt,
                'updated_at' => $createdAt,
            ]);
        }

        $this->command->info('  ✓ 45 citas médicas (25 especialidades)');
    }

    // ──────────────────────────────────────────────────
    // 10. CASOS DE GESTIÓN (35) + FOLLOW-UPS (70+)
    // ──────────────────────────────────────────────────
    private function seedCases(): void
    {
        $caseTypes = [
            ['type' => 'continuidad', 'desc' => 'Paciente con tratamiento crónico interrumpido por más de 30 días. Diagnóstico: %s. Requiere restablecimiento inmediato de servicios.'],
            ['type' => 'continuidad', 'desc' => 'Afiliado reporta interrupción de terapia de rehabilitación. Lleva 3 semanas sin sesiones de fisioterapia programadas para recuperación postquirúrgica.'],
            ['type' => 'acceso', 'desc' => 'Barrera geográfica: afiliado reside en zona rural a más de 3 horas del prestador asignado. Requiere reasignación a red más cercana o servicio de telemedicina.'],
            ['type' => 'acceso', 'desc' => 'Afiliado con discapacidad motora no puede acceder al prestador asignado por falta de infraestructura accesible. Se requiere IPS con acceso para personas con movilidad reducida.'],
            ['type' => 'medicamento', 'desc' => 'Medicamento No PBS prescrito por MIPRES (código %s) pendiente de autorización hace 15 días. Paciente sin alternativa terapéutica disponible en PBS.'],
            ['type' => 'medicamento', 'desc' => 'Desabastecimiento de medicamento esencial: %s en todas las farmacias de la red en la regional. Pacientes crónicos sin suministro.'],
            ['type' => 'urgencia', 'desc' => 'Paciente pendiente de cirugía urgente: %s. La programación quirúrgica ha sido aplazada 3 veces en el último mes.'],
            ['type' => 'urgencia', 'desc' => 'Caso de alto costo: paciente con diagnóstico de %s requiere tratamiento especializado que solo está disponible en IPS de alta complejidad fuera de la regional.'],
            ['type' => 'general', 'desc' => 'Seguimiento de auditoría concurrente en IPS %s. Hallazgos de glosa por inconsistencias en facturación de servicios del último trimestre.'],
            ['type' => 'general', 'desc' => 'Monitoreo de indicadores de oportunidad: la IPS %s presenta tiempos de espera superiores al estándar en consulta especializada y procedimientos.'],
        ];

        $diagForTemplate = ['hipertensión arterial esencial', 'diabetes mellitus tipo 2', 'enfermedad renal crónica estadio IV', 'cáncer de mama', 'artritis reumatoide', 'EPOC'];
        $medsForTemplate = ['Losartán 50mg', 'Metformina 850mg', 'Insulina NPH', 'Adalimumab 40mg', 'Salbutamol inhalador'];
        $surgeries = ['reemplazo total de rodilla', 'colecistectomía laparoscópica', 'artroscopia de hombro', 'hernioplastia inguinal', 'revascularización coronaria'];

        $casePriorities = ['media', 'media', 'alta', 'alta', 'critica', 'baja'];
        $caseStatuses = ['open', 'in_progress', 'in_progress', 'escalated', 'resolved', 'closed'];
        $gestores = User::role('Gestor de Caso')->pluck('id')->toArray();
        $admin = User::where('email', 'admin@nexusi360.com')->first()->id;
        $directors = User::role('Director Regional')->pluck('id')->toArray();

        $followUpActions = [
            'Se contactó al afiliado telefónicamente para verificar estado de servicio.',
            'Se realizó gestión con la IPS para agilizar la autorización pendiente.',
            'Se envió comunicación al prestador solicitando priorización del caso.',
            'Se verificó en sistema que la autorización fue emitida. Pendiente confirmación de cita.',
            'Se escaló el caso a Dirección Regional por incumplimiento de tiempos.',
            'Se realizó visita al punto de atención para verificar disponibilidad del servicio.',
            'Afiliado confirma que recibió el servicio/medicamento solicitado.',
            'Se realizó seguimiento telefónico. Afiliado reporta mejoría en la atención.',
            'Se gestionó remisión a IPS de mayor complejidad dentro de la red.',
            'Se verificó cumplimiento de compromisos adquiridos con la IPS.',
        ];

        for ($i = 0; $i < 35; $i++) {
            $caseT = $caseTypes[$i % count($caseTypes)];
            $priority = $casePriorities[array_rand($casePriorities)];
            $status = $caseStatuses[array_rand($caseStatuses)];
            $affiliate = $this->affiliates[$i % count($this->affiliates)];
            $regional = $this->regionals[array_keys($this->regionals)[$i % count($this->regionals)]];
            $createdAt = Carbon::now()->subDays(rand(5, 90));
            $creator = !empty($gestores) ? $gestores[array_rand($gestores)] : $admin;
            $assignee = !empty($gestores) ? $gestores[array_rand($gestores)] : null;
            $escalatee = $status === 'escalated' && !empty($directors) ? $directors[array_rand($directors)] : null;

            // Replace placeholders in description
            $desc = $caseT['desc'];
            $providerName = $this->providers[array_rand($this->providers)]['name'];
            if (str_contains($desc, '%s')) {
                $replacement = match ($caseT['type']) {
                    'medicamento' => $medsForTemplate[array_rand($medsForTemplate)],
                    'urgencia' => $surgeries[array_rand($surgeries)],
                    'general' => $providerName,
                    default => $diagForTemplate[array_rand($diagForTemplate)],
                };
                $desc = sprintf($desc, $replacement);
            }

            $case = CaseRecord::create([
                'case_number' => 'CASO-' . strtoupper(Str::random(8)),
                'affiliate_id' => $affiliate['id'],
                'affiliate_name' => $affiliate['name'],
                'affiliate_document' => $affiliate['document'],
                'type' => $caseT['type'],
                'priority' => $priority,
                'status' => $status,
                'description' => $desc,
                'regional_id' => $regional['id'],
                'assigned_to' => in_array($status, ['in_progress', 'resolved', 'closed', 'escalated']) ? $assignee : null,
                'escalated_to' => $escalatee,
                'escalation_reason' => $status === 'escalated' ? 'Incumplimiento de tiempos de respuesta. Se requiere intervención de la dirección regional.' : null,
                'resolution' => in_array($status, ['resolved', 'closed']) ? 'Caso resuelto satisfactoriamente. Se verificó acceso efectivo del afiliado al servicio requerido.' : null,
                'resolved_at' => in_array($status, ['resolved', 'closed']) ? $createdAt->copy()->addDays(rand(3, 20)) : null,
                'created_by' => $creator,
                'created_at' => $createdAt,
                'updated_at' => $createdAt,
            ]);

            // Create 2-5 follow-ups per case
            $numFollowUps = rand(2, 5);
            for ($j = 0; $j < $numFollowUps; $j++) {
                $followUpDate = $createdAt->copy()->addDays($j + 1)->addHours(rand(8, 17));
                CaseFollowUp::create([
                    'case_record_id' => $case->id,
                    'note' => $followUpActions[array_rand($followUpActions)],
                    'action_taken' => ['contacto_telefonico', 'gestion_ips', 'escalamiento', 'verificacion', 'visita_campo'][array_rand(['contacto_telefonico', 'gestion_ips', 'escalamiento', 'verificacion', 'visita_campo'])],
                    'created_by' => $creator,
                    'created_at' => $followUpDate,
                    'updated_at' => $followUpDate,
                ]);
            }
        }

        $this->command->info('  ✓ 35 casos de gestión + ~105 seguimientos');
    }

    // ──────────────────────────────────────────────────
    // 11. AUDIT LOGS (100+)
    // ──────────────────────────────────────────────────
    private function seedAuditLogs(): void
    {
        $actions = ['create', 'update', 'login', 'create', 'update', 'create'];
        $models = [
            'App\\Models\\Authorization',
            'App\\Models\\Transaction',
            'App\\Models\\Payout',
            'App\\Models\\Pqrd',
            'App\\Models\\CaseRecord',
            'App\\Models\\Appointment',
            'App\\Models\\Dispensation',
            'App\\Models\\Provider',
            'App\\Models\\User',
        ];
        $userIds = User::pluck('id')->toArray();
        $ips = ['10.0.0.1', '10.0.0.2', '10.0.0.5', '10.0.0.8', '10.0.1.1', '190.25.32.45', '190.131.200.100', '181.52.88.15', '200.69.103.22', '186.155.40.67'];

        for ($i = 0; $i < 120; $i++) {
            $action = $actions[array_rand($actions)];
            $model = $action === 'login' ? 'App\\Models\\User' : $models[array_rand($models)];
            $createdAt = Carbon::now()->subDays(rand(0, 30))->subHours(rand(0, 23))->subMinutes(rand(0, 59));

            AuditLog::create([
                'user_id' => $userIds[array_rand($userIds)],
                'action' => $action,
                'model_type' => $model,
                'model_id' => rand(1, 80),
                'changes' => $action === 'login' ? ['ip' => $ips[array_rand($ips)]] : [
                    'old' => ['status' => 'pending'],
                    'new' => ['status' => $action === 'create' ? 'pending' : 'approved'],
                ],
                'ip_address' => $ips[array_rand($ips)],
                'user_agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                'created_at' => $createdAt,
            ]);
        }

        $this->command->info('  ✓ 120 registros de auditoría (últimos 30 días)');
    }

    // ──────────────────────────────────────────────────
    // HELPERS
    // ──────────────────────────────────────────────────
    private function generateAuthNote(string $status, string $diagnosis): ?string
    {
        return match ($status) {
            'approved' => 'Autorización aprobada conforme a protocolo clínico para ' . $diagnosis,
            'denied' => 'No se aprueba. Requiere primera valoración por medicina general antes de remisión a especialista.',
            'pending' => 'Pendiente de revisión por comité técnico-científico.',
            'expired' => 'Autorización vencida. El afiliado no hizo uso del servicio en el plazo establecido.',
            'cancelled' => 'Cancelada a solicitud del afiliado.',
            default => null,
        };
    }

    // ──────────────────────────────────────────────────
    // 12. PORTAL PRESTADOR — Usuario PS + Cartera + Facturas
    // ──────────────────────────────────────────────────
    private function seedProviderPortal(): void
    {
        $admin = User::where('email', 'admin@nexusi360.com')->first();

        // Crear usuario portal para Helppiu SAS
        $helppiuProvider = Provider::where('nit', '901269920')->first();
        if (!$helppiuProvider) {
            $this->command->warn('  ⚠ Proveedor Helppiu SAS no encontrado.');
            return;
        }

        $psUser = User::firstOrCreate(
            ['email' => 'ps@helppiu.com'],
            [
                'name' => 'Portal Helppiu SAS',
                'password' => $this->password,
                'document_type' => 'CC',
                'document_number' => '9012699201',
                'phone' => '3157164899',
                'regional_id' => $this->regionals['BOG']['id'] ?? null,
                'provider_id' => $helppiuProvider->id,
                'is_active' => true,
            ]
        );
        $psUser->assignRole('IPS');

        // También crear usuarios PS para algunos otros prestadores
        $otherProviders = Provider::whereIn('nit', ['860015536-1', '890331524-1', '804002598-1'])->get();
        foreach ($otherProviders as $op) {
            $opUser = User::firstOrCreate(
                ['email' => 'ps-' . Str::slug($op->name) . '@nuevaeps.com.co'],
                [
                    'name' => 'Portal ' . $op->name,
                    'password' => $this->password,
                    'document_type' => 'CC',
                    'document_number' => str_replace('-', '', $op->nit) . '0',
                    'phone' => $op->contact_phone,
                    'regional_id' => $op->regional_id,
                    'provider_id' => $op->id,
                    'is_active' => true,
                ]
            );
            $opUser->assignRole('IPS');
        }

        // Crear facturas / cartera para múltiples prestadores
        $concepts = [
            'Servicios médicos generales — mensual',
            'Consultas especializadas — liquidación quincenal',
            'Procedimientos quirúrgicos — mes anterior',
            'Servicios de urgencias — liquidación',
            'Medicamentos dispensados — POS',
            'Servicios de laboratorio clínico',
            'Imágenes diagnósticas — mensual',
            'Hospitalización — liquidación mensual',
        ];

        $providersForInvoices = Provider::where('kyc_verified', true)
            ->where('id', '!=', $helppiuProvider->id)
            ->limit(9)
            ->get()
            ->push($helppiuProvider);

        foreach ($providersForInvoices as $prov) {
            $isHelppiu = $prov->nit === '901269920';
            $numInvoices = $isHelppiu ? 8 : rand(2, 5);

            for ($i = 0; $i < $numInvoices; $i++) {
                $periodStart = now()->subMonths(rand(0, 3))->startOfMonth();
                $periodEnd = $periodStart->copy()->endOfMonth();
                $createdAt = $periodEnd->copy()->addDays(rand(5, 15));
                $dueDate = $periodEnd->copy()->addDays(30);

                // Para Helppiu SAS: incluir una factura de exactamente $5,000 pendiente (para prueba Bre-B)
                if ($isHelppiu && $i === 0) {
                    $amount = 5000;
                    $status = 'approved';
                    $concept = 'Servicios de pasarela de pagos — prueba Bre-B';
                } elseif ($isHelppiu && $i === 1) {
                    $amount = 15000;
                    $status = 'pending';
                    $concept = 'Servicios de integración API — mensual';
                } elseif ($isHelppiu && $i < 4) {
                    $amount = rand(50000, 500000);
                    $amount = round($amount / 1000) * 1000;
                    $status = 'paid';
                    $concept = $concepts[array_rand($concepts)];
                } else {
                    $isFarmacia = str_contains($prov->name, 'Audifarma') || str_contains($prov->name, 'Cruz Verde');
                    if ($isFarmacia) {
                        $amount = rand(100000, 2000000);
                    } else {
                        $amount = rand(500000, 10000000);
                    }
                    $amount = round($amount / 1000) * 1000;
                    $statuses = ['pending', 'pending', 'approved', 'paid', 'paid', 'paid'];
                    $status = $statuses[array_rand($statuses)];
                    $concept = $concepts[array_rand($concepts)];
                }

                $paidAt = null;
                $payoutId = null;

                if ($status === 'paid') {
                    $paidAt = $createdAt->copy()->addDays(rand(5, 20));
                    // Buscar o crear payout asociado
                    $existingPayout = Payout::where('provider_id', $prov->id)
                        ->where('status', 'approved')
                        ->inRandomOrder()->first();
                    $payoutId = $existingPayout?->id;
                }

                ProviderInvoice::create([
                    'invoice_number' => 'FAC-' . strtoupper(Str::random(10)),
                    'provider_id' => $prov->id,
                    'concept' => $concept,
                    'service_period_start' => $periodStart,
                    'service_period_end' => $periodEnd,
                    'amount' => $amount,
                    'status' => $status,
                    'services_count' => rand(5, 50),
                    'due_date' => $dueDate,
                    'paid_at' => $paidAt,
                    'payout_id' => $payoutId,
                    'notes' => $status === 'paid' ? 'Pagado vía Bre-B' : null,
                    'created_by' => $admin->id,
                    'created_at' => $createdAt,
                    'updated_at' => $createdAt,
                ]);
            }
        }

        $this->command->info('  ✓ Portal PS: usuario Helppiu SAS + ' . ProviderInvoice::count() . ' facturas de cartera');
    }
}
