<?php

namespace App\Services;

use App\Models\Appointment;
use Carbon\Carbon;

/**
 * Construye los textos de WhatsApp de las citas.
 *
 * Se mantiene separado del observer para que los mensajes sean fáciles de
 * cambiar sin mezclar la lógica de estados con el formato del texto.
 */
class AppointmentWhatsAppMessage
{
    public function confirmed(Appointment $appointment): string
    {
        $appointment->loadMissing(['client', 'service.employee', 'employee', 'business']);

        $lines = [
            '¡Hola, ' . $this->clientName($appointment) . '! 👋',
            '',
            'Tu cita de ' . $this->serviceName($appointment)
                . ' con ' . $this->employeeName($appointment)
                . ' en ' . $this->businessName($appointment)
                . ' está confirmada.',
            '',
            '📅 ' . $this->date($appointment),
            '🕐 ' . $this->time($appointment),
        ];

        $address = $this->address($appointment);

        if ($address !== null) {
            $lines[] = '📍 ' . $address;
        }

        $lines[] = '';
        $lines[] = '¡Te esperamos!';

        return implode("\n", $lines);
    }

    public function cancelled(Appointment $appointment): string
    {
        $appointment->loadMissing(['client', 'service.employee', 'employee', 'business']);

        $reason = trim((string) $appointment->cancellation_reason);

        return 'Hola, ' . $this->clientName($appointment) . '.' . "\n\n"
            . 'Tu cita de ' . $this->serviceName($appointment)
            . ' con ' . $this->employeeName($appointment)
            . ' para el ' . $this->date($appointment)
            . ' a las ' . $this->time($appointment)
            . ' fue cancelada.' . "\n\n"
            . 'Motivo: ' . ($reason !== '' ? $reason : 'No especificado.');
    }

    private function clientName(Appointment $appointment): string
    {
        return trim((string) ($appointment->client?->name ?? '')) ?: 'cliente';
    }

    private function serviceName(Appointment $appointment): string
    {
        return trim((string) ($appointment->service?->name ?? '')) ?: 'tu servicio';
    }

    private function employeeName(Appointment $appointment): string
    {
        return trim((string) (
            $appointment->employee?->name
            ?? $appointment->service?->employee?->name
            ?? ''
        )) ?: 'el profesional';
    }

    private function businessName(Appointment $appointment): string
    {
        return trim((string) ($appointment->business?->name ?? '')) ?: 'el negocio';
    }

    private function address(Appointment $appointment): ?string
    {
        $address = trim((string) ($appointment->business?->address ?? ''));

        return $address !== '' ? $address : null;
    }

    private function date(Appointment $appointment): string
    {
        if (! $appointment->date) {
            return 'fecha por confirmar';
        }

        return ucfirst($appointment->date->locale('es')->translatedFormat('l d \d\e F'));
    }

    private function time(Appointment $appointment): string
    {
        if (! $appointment->start_time) {
            return 'hora por confirmar';
        }

        return Carbon::parse($appointment->start_time)->format('H:i');
    }
}
