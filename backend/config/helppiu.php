<?php

return [
    'api_key' => env('HELPPIU_API_KEY'),
    'secret' => env('HELPPIU_SECRET'),
    'base_url' => env('HELPPIU_BASE_URL', 'https://helppiupay.com/api/v1'),
    'webhook_secret' => env('HELPPIU_WEBHOOK_SECRET'),
];
