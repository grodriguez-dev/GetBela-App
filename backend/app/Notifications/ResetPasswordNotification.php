<?php

namespace App\Notifications;

use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Notifications\Messages\MailMessage;

class ResetPasswordNotification extends ResetPassword
{
    /**
     * Construye el correo en español con el enlace al frontend.
     */
    protected function buildMailMessage($url)
    {
        $minutes = config(
            'auth.passwords.'.config('auth.defaults.passwords').'.expire',
            60
        );

        return (new MailMessage)
            ->subject('Restablece tu contraseña de GetBela')
            ->greeting('Hola')
            ->line('Recibimos una solicitud para restablecer la contraseña de tu cuenta en GetBela.')
            ->action('Crear nueva contraseña', $url)
            ->line("Este enlace vence en {$minutes} minutos.")
            ->line('Si no solicitaste este cambio, puedes ignorar este correo. Tu contraseña actual seguirá funcionando.');
    }
}
