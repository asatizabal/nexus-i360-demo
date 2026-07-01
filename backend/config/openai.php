<?php

return [
    // OpenAI package config
    'api_key' => env('OPENAI_API_KEY'),
    'organization' => env('OPENAI_ORGANIZATION'),
    'project' => env('OPENAI_PROJECT'),
    'base_uri' => env('OPENAI_BASE_URL'),
    'request_timeout' => env('OPENAI_REQUEST_TIMEOUT', 30),

    // Custom NEXUS config
    'model' => env('OPENAI_MODEL', 'gpt-4-turbo-preview'),
    'max_tokens' => (int) env('OPENAI_MAX_TOKENS', 1000),
    'temperature' => (float) env('OPENAI_TEMPERATURE', 0.7),
];
