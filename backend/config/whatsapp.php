<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Gateway de WhatsApp
    |--------------------------------------------------------------------------
    |
    | El daemon local (whatsapp-web.js) expone una API HTTP mínima. Desde el
    | contenedor del backend se alcanza en la IP del bridge de Docker, que es
    | la que el daemon tiene en escucha.
    |
    | En el host, el daemon corre con WA_API_BIND=172.20.0.1 (la gateway del
    | bridge) y ufw sólo permite ese puerto desde 172.20.0.0/16, así que la
    | API no queda expuesta a internet.
    |
    */

    'gateway_url' => env('WHATSAPP_GATEWAY_URL', 'http://172.20.0.1:8790'),

    /*
    | Segundos de espera máxima para el envío. El daemon responde rápido,
    | pero el primer arranque puede tardar mientras se restaura la sesión.
    */
    'timeout' => (int) env('WHATSAPP_TIMEOUT', 15),

    /*
    | Enviar avisos al cliente cuando cambia el estado de la cita.
    */
    'notify_on_confirmed' => (bool) env('WHATSAPP_NOTIFY_CONFIRMED', true),

    'notify_on_cancelled' => (bool) env('WHATSAPP_NOTIFY_CANCELLED', true),

    /*
    | Avisar al negocio (no al cliente) cuando se agenda una cita y queda
    | esperando aprobación.
    */
    'notify_business_on_pending' => (bool) env('WHATSAPP_NOTIFY_BUSINESS_PENDING', false),

];
