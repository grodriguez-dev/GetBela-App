<?php

namespace Tests\Feature;

use App\Models\User;
use App\Notifications\ResetPasswordNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Tests\TestCase;

class PasswordResetTest extends TestCase
{
    use RefreshDatabase;

    public function test_password_reset_link_can_be_requested(): void
    {
        Notification::fake();

        $user = User::factory()->create(['email' => 'reset@getbela.com']);

        $response = $this->postJson('/api/forgot-password', [
            'email' => 'reset@getbela.com',
        ]);

        $response->assertOk()
            ->assertJson([
                'message' => 'Si el correo está registrado, te enviamos un enlace para restablecer tu contraseña.',
            ]);

        $this->assertDatabaseHas('password_reset_tokens', [
            'email' => 'reset@getbela.com',
        ]);

        Notification::assertSentTo($user, ResetPasswordNotification::class);
    }

    public function test_password_reset_request_does_not_reveal_unknown_emails(): void
    {
        Notification::fake();

        $response = $this->postJson('/api/forgot-password', [
            'email' => 'nadie@getbela.com',
        ]);

        $response->assertOk()
            ->assertJson([
                'message' => 'Si el correo está registrado, te enviamos un enlace para restablecer tu contraseña.',
            ]);

        Notification::assertNothingSent();
    }

    public function test_password_can_be_reset_with_a_valid_token(): void
    {
        $user = User::factory()->create([
            'email' => 'reset@getbela.com',
            'password' => Hash::make('clave-vieja'),
        ]);

        $user->createToken('dispositivo-anterior');

        $token = Password::broker()->createToken($user);

        $response = $this->postJson('/api/reset-password', [
            'token' => $token,
            'email' => 'reset@getbela.com',
            'password' => 'clave-nueva-123',
            'password_confirmation' => 'clave-nueva-123',
        ]);

        $response->assertOk()
            ->assertJson([
                'message' => 'Contraseña actualizada. Ya puedes iniciar sesión.',
            ]);

        $this->assertTrue(Hash::check('clave-nueva-123', $user->fresh()->password));
        $this->assertDatabaseMissing('password_reset_tokens', ['email' => 'reset@getbela.com']);
        $this->assertCount(0, $user->fresh()->tokens);
    }

    public function test_password_reset_fails_with_an_invalid_token(): void
    {
        $user = User::factory()->create([
            'email' => 'reset@getbela.com',
            'password' => Hash::make('clave-vieja'),
        ]);

        $response = $this->postJson('/api/reset-password', [
            'token' => 'token-invalido',
            'email' => 'reset@getbela.com',
            'password' => 'clave-nueva-123',
            'password_confirmation' => 'clave-nueva-123',
        ]);

        $response->assertStatus(422)
            ->assertJsonPath('errors.email.0', 'El enlace para restablecer la contraseña no es válido o ya venció.');

        $this->assertTrue(Hash::check('clave-vieja', $user->fresh()->password));
    }

    public function test_reset_email_points_to_the_frontend_with_a_spanish_message(): void
    {
        $user = User::factory()->make(['email' => 'reset@getbela.com']);

        $mail = (new ResetPasswordNotification('token-de-prueba'))->toMail($user);

        $this->assertSame('Restablece tu contraseña de GetBela', $mail->subject);
        $this->assertStringContainsString(
            config('app.frontend_url').'/reset-password/token-de-prueba',
            $mail->actionUrl
        );
        $this->assertStringContainsString(
            urlencode('reset@getbela.com'),
            $mail->actionUrl
        );
    }
}
