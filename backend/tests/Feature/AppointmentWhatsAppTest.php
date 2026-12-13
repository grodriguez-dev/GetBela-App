<?php

namespace Tests\Feature;

use App\Models\Appointment;
use App\Models\Business;
use App\Models\Client;
use App\Models\Employee;
use App\Models\Service;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class AppointmentWhatsAppTest extends TestCase
{
    use RefreshDatabase;

    private Business $business;

    private User $owner;

    private Employee $employee;

    private Service $service;

    private Client $client;

    protected function setUp(): void
    {
        parent::setUp();

        config([
            'whatsapp.gateway_url' => 'http://gateway.test',
            'whatsapp.notify_on_confirmed' => true,
            'whatsapp.notify_on_cancelled' => true,
        ]);

        Http::fake();

        $this->business = Business::factory()->create([
            'name' => 'GetBela Test',
            'address' => 'Av. Principal, Local 4',
        ]);

        $this->owner = User::factory()->owner($this->business->id)->create();

        $this->employee = Employee::factory()->create([
            'business_id' => $this->business->id,
            'name' => 'Carlos',
        ]);

        $this->service = Service::factory()->create([
            'business_id' => $this->business->id,
            'employee_id' => $this->employee->id,
            'name' => 'Corte y peinado',
        ]);

        $this->client = Client::factory()->create([
            'business_id' => $this->business->id,
            'name' => 'María',
            'phone' => '+584123334567',
        ]);
    }

    public function test_confirmed_appointment_sends_the_approved_message(): void
    {
        $appointment = $this->appointment();

        $this->actingAs($this->owner, 'sanctum');

        $this->patchJson("/api/appointments/{$appointment->id}/status", [
            'status' => 'confirmed',
        ])->assertOk();

        $text = $this->sentMessage();
        $expectedDate = ucfirst(
            $appointment->date->locale('es')->translatedFormat('l d \d\e F')
        );

        $this->assertStringContainsString('¡Hola, María! 👋', $text);
        $this->assertStringContainsString(
            'Tu cita de Corte y peinado con Carlos en GetBela Test está confirmada.',
            $text
        );
        $this->assertStringContainsString('📅 ' . $expectedDate, $text);
        $this->assertStringContainsString('🕐 10:30', $text);
        $this->assertStringContainsString('📍 Av. Principal, Local 4', $text);
        $this->assertStringContainsString('¡Te esperamos!', $text);

        Http::assertSent(fn (Request $request) => $request->data()['to'] === '584123334567');
    }

    public function test_cancelled_appointment_stores_the_reason_and_sends_it(): void
    {
        $appointment = $this->appointment();

        $this->actingAs($this->owner, 'sanctum');

        $this->patchJson("/api/appointments/{$appointment->id}/status", [
            'status' => 'cancelled',
            'cancellation_reason' => 'El profesional tuvo una emergencia.',
        ])->assertOk();

        $this->assertDatabaseHas('appointments', [
            'id' => $appointment->id,
            'status' => 'cancelled',
            'cancellation_reason' => 'El profesional tuvo una emergencia.',
        ]);

        $text = $this->sentMessage();

        $this->assertStringContainsString('Hola, María.', $text);
        $this->assertStringContainsString('fue cancelada.', $text);
        $this->assertStringContainsString(
            'Motivo: El profesional tuvo una emergencia.',
            $text
        );
    }

    public function test_cancellation_requires_a_reason(): void
    {
        $appointment = $this->appointment();

        $this->actingAs($this->owner, 'sanctum');

        $this->patchJson("/api/appointments/{$appointment->id}/status", [
            'status' => 'cancelled',
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors('cancellation_reason');

        $this->assertDatabaseHas('appointments', [
            'id' => $appointment->id,
            'status' => 'pending',
        ]);

        Http::assertNothingSent();
    }

    public function test_expired_pending_appointment_gets_a_system_reason(): void
    {
        $appointment = $this->appointment([
            'date' => now()->format('Y-m-d'),
            'start_time' => now()->subHours(2)->format('H:i:s'),
            'end_time' => now()->subHour()->format('H:i:s'),
        ]);

        $result = Appointment::autoResolveExpired($this->business->id);

        $this->assertSame(1, $result['cancelled']);
        $this->assertDatabaseHas('appointments', [
            'id' => $appointment->id,
            'status' => 'cancelled',
            'cancellation_reason' => 'La cita no fue confirmada antes de su hora de finalización.',
        ]);

        $text = $this->sentMessage();

        $this->assertStringContainsString(
            'Motivo: La cita no fue confirmada antes de su hora de finalización.',
            $text
        );
    }

    public function test_appointment_without_client_phone_does_not_send_whatsapp(): void
    {
        $this->client->update(['phone' => '']);

        $appointment = $this->appointment();

        $this->actingAs($this->owner, 'sanctum');

        $this->patchJson("/api/appointments/{$appointment->id}/status", [
            'status' => 'confirmed',
        ])->assertOk();

        Http::assertNothingSent();
    }

    private function appointment(array $overrides = []): Appointment
    {
        return Appointment::factory()->create(array_merge([
            'business_id' => $this->business->id,
            'service_id' => $this->service->id,
            'employee_id' => $this->employee->id,
            'client_id' => $this->client->id,
            'date' => now()->addDays(3)->format('Y-m-d'),
            'start_time' => '10:30:00',
            'end_time' => '11:30:00',
            'status' => 'pending',
            'total_price' => 40,
        ], $overrides));
    }

    private function sentMessage(): string
    {
        $message = '';

        Http::assertSent(function (Request $request) use (&$message) {
            if ($request->url() === 'http://gateway.test/send') {
                $message = (string) ($request->data()['text'] ?? '');
            }

            return $request->url() === 'http://gateway.test/send';
        });

        return $message;
    }
}
