<?php

namespace App\Services;

use App\Support\Phone;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * Gateway de salida de WhatsApp.
 *
 * Envia los mensajes a traves del daemon local (whatsapp-web.js), que mantiene
 * la sesion de WhatsApp Web vinculada y expone una API HTTP muy pequena.
 *
 * Por que el daemon y no la API de Meta:
 * la API oficial exige una cuenta de Meta Business, un numero dedicado y una
 * plantilla aprobada. El daemon usa el mismo protocolo que la web de
 * WhatsApp (WebSocket), asi que no necesita nada de eso y funciona con el
 * numero que ya esta vinculado.
 *
 * La URL del daemon se resuelve con la variable WHATSAPP_GATEWAY_URL. El
 * contenedor del backend la alcanza en la IP del bridge de Docker.
 */
class WhatsAppGateway
{
    /**
     * Envia un mensaje de texto y devuelve el resultado del daemon.
     *
     * @return array{ok: bool, id: ?string, error: ?string}
     */
    public function send(string $phone, string $text): array
    {
        $digits = preg_replace('/\D+/', '', $phone) ?? '';

        if (strlen($digits) < 7) {
            return ['ok' => false, 'id' => null, 'error' => 'Numero de telefono invalido.'];
        }

        if (trim($text) === '') {
            return ['ok' => false, 'id' => null, 'error' => 'El mensaje esta vacio.'];
        }

        $base = rtrim((string) config('whatsapp.gateway_url'), '/');

        if ($base === '') {
            return ['ok' => false, 'id' => null, 'error' => 'WHATSAPP_GATEWAY_URL no esta configurado.'];
        }

        try {
            $response = Http::timeout((int) config('whatsapp.timeout'))
                ->acceptJson()
                ->post($base . '/send', [
                    'to' => $digits,
                    'text' => $text,
                ]);
        } catch (\Throwable $e) {
            Log::error('WhatsApp: no se pudo contactar al gateway.', [
                'gateway' => $base,
                'error' => $e->getMessage(),
            ]);

            return ['ok' => false, 'id' => null, 'error' => $e->getMessage()];
        }

        if (! $response->successful()) {
            $error = $response->json('error') ?? 'El gateway respondio con estado ' . $response->status();

            Log::error('WhatsApp: el gateway rechazo el mensaje.', [
                'gateway' => $base,
                'status' => $response->status(),
                'body' => $response->body(),
            ]);

            return ['ok' => false, 'id' => null, 'error' => $error];
        }

        $id = $response->json('id');

        return ['ok' => true, 'id' => is_string($id) ? $id : null, 'error' => null];
    }

    /**
     * Estado del daemon: "ready", "awaiting_qr", "disconnected", etc.
     *
     * @return array{status: ?string, error: ?string}
     */
    public function status(): array
    {
        $base = rtrim((string) config('whatsapp.gateway_url'), '/');

        if ($base === '') {
            return ['status' => null, 'error' => 'WHATSAPP_GATEWAY_URL no esta configurado.'];
        }

        try {
            $response = Http::timeout(5)->acceptJson()->get($base . '/state');
        } catch (\Throwable $e) {
            return ['status' => null, 'error' => $e->getMessage()];
        }

        if (! $response->successful()) {
            return ['status' => null, 'error' => 'El gateway respondio con estado ' . $response->status()];
        }

        return [
            'status' => $response->json('status'),
            'error' => $response->json('lastError'),
        ];
    }

    /**
     * Normaliza el telefono de un cliente al formato que espera el daemon:
     * solo digitos, con codigo de pais y sin el prefijo "+".
     *
     * Acepta las mismas variantes que App\Support\Phone::normalize(), que es
     * el formateador canonico del proyecto: "+584123334567",
     * "584123334567", "4123334567" y "04123334567".
     */
    public static function toGatewayNumber(string $phone): string
    {
        // Reutilizamos el normalizador canonico del proyecto para no
        // duplicar las reglas de formato.
        $normalized = Phone::normalize($phone);

        if ($normalized === null) {
            return '';
        }

        // "+584123334567" -> "584123334567"
        return ltrim($normalized, '+');
    }
}
