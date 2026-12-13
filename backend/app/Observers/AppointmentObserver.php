<?php

namespace App\Observers;

use App\Models\Appointment;
use App\Services\AppointmentWhatsAppMessage;
use App\Services\WhatsAppGateway;
use Illuminate\Support\Facades\Log;

class AppointmentObserver
{
    public function __construct(
        protected WhatsAppGateway $gateway,
        protected AppointmentWhatsAppMessage $messages
    ) {
    }

    /**
     * Se dispara cuando una cita entra al sistema por primera vez.
     */
    public function created(Appointment $appointment)
    {
        // Si el cliente agenda desde el Front de la web, entra en 'pending'
        if ($appointment->status === 'pending') {
            Log::info("ALERTA INTERNA - Negocio #{$appointment->business_id}: El cliente asignó una nueva cita (#{$appointment->id}) esperando aprobación.");
        }
    }

    /**
     * Se dispara automáticamente cuando el Owner actualiza cualquier columna de la cita.
     */
    public function updated(Appointment $appointment)
    {
        // Filtro de seguridad: Evaluamos ÚNICAMENTE si el 'status' cambió de valor
        if ($appointment->isDirty('status')) {
            $nuevoEstado = $appointment->status;

            switch ($nuevoEstado) {
                case 'confirmed':
                    if (config('whatsapp.notify_on_confirmed')) {
                        $this->enviarNotificacionWhatsApp($appointment, $this->messages->confirmed($appointment));
                    }
                    break;

                case 'cancelled':
                    if (config('whatsapp.notify_on_cancelled')) {
                        $this->enviarNotificacionWhatsApp($appointment, $this->messages->cancelled($appointment));
                    }
                    break;

                case 'completed':
                    Log::info("HISTORIAL FINANCIERO: Cita #{$appointment->id} completada. Ingresos y comisiones procesados.");
                    break;

                case 'no_show':
                    Log::info("HISTORIAL CLIENTES: Cita #{$appointment->id} marcada como Inasistencia (No-Show).");
                    break;
            }
        }
    }

    /**
     * Envía la notificación al cliente a través del gateway de WhatsApp.
     *
     * Un fallo aquí NUNCA debe romper el cambio de estado de la cita: se
     * registra en el log y la agenda sigue su curso normal.
     */
    protected function enviarNotificacionWhatsApp(Appointment $appointment, string $mensaje)
    {
        // Cargamos la relación del cliente de forma segura si no está en la memoria caché de Eloquent
        $appointment->loadMissing('client');

        if (! $appointment->client || ! $appointment->client->phone) {
            Log::warning("ADVERTENCIA: La cita #{$appointment->id} cambió de estado pero el cliente no posee un número telefónico asignado.");

            return;
        }

        $telefono = WhatsAppGateway::toGatewayNumber($appointment->client->phone);
        $nombreCliente = $appointment->client->name;

        $resultado = $this->gateway->send($telefono, $mensaje);

        if ($resultado['ok']) {
            Log::info("WHATSAPP ENVIADO: {$nombreCliente} ({$telefono}) · Cita #{$appointment->id} · id={$resultado['id']}");

            return;
        }

        Log::error("WHATSAPP NO ENVIADO: {$nombreCliente} ({$telefono}) · Cita #{$appointment->id} · {$resultado['error']}");
    }
}
