<?php

namespace Tests\Feature;

use App\Models\Business;
use App\Models\Category;
use App\Models\Employee;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class IndependentStylistTest extends TestCase
{
    use RefreshDatabase;

    /** @test */
    public function test_an_independent_registration_creates_a_single_employee_with_the_owner_name()
    {
        $response = $this->postJson('/api/register', [
            'name' => 'Ana Independiente',
            'email' => 'ana@getbela.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'business_name' => 'Ana Beauty Studio',
            'business_type' => 'independent',
            'modality' => 'local',
        ]);

        $response->assertStatus(201);

        $owner = User::where('email', 'ana@getbela.com')->firstOrFail();
        $business = Business::where('slug', 'ana-beauty-studio')->firstOrFail();

        $this->assertDatabaseCount('employees', 1);
        $this->assertDatabaseHas('employees', [
            'business_id' => $business->id,
            'user_id' => $owner->id,
            'name' => 'Ana Independiente',
            'specialty' => null,
            'commission_percentage' => null,
        ]);
    }

    /** @test */
    public function test_a_salon_registration_does_not_create_an_automatic_employee()
    {
        $response = $this->postJson('/api/register', [
            'name' => 'Dueña Salón',
            'email' => 'salon@getbela.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'business_name' => 'Salón Equipo',
            'business_type' => 'salon',
            'modality' => 'local',
        ]);

        $response->assertStatus(201);
        $this->assertDatabaseCount('employees', 0);
    }

    /** @test */
    public function test_business_update_syncs_the_business_phone_to_the_single_stylist()
    {
        [$owner, $business, $employee] = $this->createIndependentBusiness();

        $this->actingAs($owner, 'sanctum')
            ->postJson('/api/business/update', [
                'name' => 'Nuevo Nombre Comercial',
                'phone' => '+584121234567',
                'address' => 'Nueva dirección',
            ])
            ->assertStatus(200);

        $this->assertDatabaseCount('employees', 1);
        $this->assertDatabaseHas('employees', [
            'id' => $employee->id,
            'name' => 'Ana Independiente',
            'phone' => '+584121234567',
        ]);
    }

    /** @test */
    public function test_an_independent_owner_can_read_and_update_stylist_settings()
    {
        [$owner] = $this->createIndependentBusiness();

        $this->actingAs($owner, 'sanctum')
            ->getJson('/api/stylist')
            ->assertStatus(200)
            ->assertJsonPath('stylist.name', 'Ana Independiente');

        $this->actingAs($owner, 'sanctum')
            ->putJson('/api/stylist', [
                'name' => 'Ana Actualizada',
                'specialty' => 'Manicurista',
                'commission_percentage' => 25.5,
            ])
            ->assertStatus(200)
            ->assertJsonPath('stylist.name', 'Ana Actualizada')
            ->assertJsonPath('stylist.specialty', 'Manicurista');

        $this->assertDatabaseHas('employees', [
            'name' => 'Ana Actualizada',
            'specialty' => 'Manicurista',
            'commission_percentage' => 25.5,
        ]);
    }

    /** @test */
    public function test_a_salon_cannot_use_the_stylist_settings_endpoint()
    {
        $business = Business::create([
            'name' => 'Salón',
            'slug' => 'salon-stylist-test',
            'type' => 'salon',
            'phone' => '+584121234567',
            'address' => 'Dirección',
        ]);

        $owner = User::factory()->create([
            'business_id' => $business->id,
            'role' => 'owner',
        ]);

        $this->actingAs($owner, 'sanctum')
            ->getJson('/api/stylist')
            ->assertStatus(403);
    }

    /** @test */
    public function test_independent_employee_management_routes_are_blocked()
    {
        [$owner, $business, $employee] = $this->createIndependentBusiness();

        $this->actingAs($owner, 'sanctum')
            ->postJson('/api/employees', [
                'name' => 'Otro Estilista',
                'commission_percentage' => 10,
            ])
            ->assertStatus(403);

        $this->actingAs($owner, 'sanctum')
            ->putJson("/api/employees/{$employee->id}", [
                'name' => 'Intento de cambio',
            ])
            ->assertStatus(403);

        $this->actingAs($owner, 'sanctum')
            ->deleteJson("/api/employees/{$employee->id}")
            ->assertStatus(403);

        $this->assertDatabaseHas('users', ['id' => $owner->id]);
        $this->assertDatabaseHas('employees', ['id' => $employee->id]);
    }

    /** @test */
    public function test_an_independent_service_is_assigned_to_the_single_stylist_automatically()
    {
        [$owner, $business, $employee] = $this->createIndependentBusiness();
        $category = Category::factory()->create();

        $this->actingAs($owner, 'sanctum')
            ->postJson('/api/services', [
                'name' => 'Corte y peinado',
                'category_id' => $category->id,
                'price' => 20,
                'duration_minutes' => 60,
            ])
            ->assertStatus(201)
            ->assertJsonPath('service.employee_id', $employee->id);

        $this->assertDatabaseHas('services', [
            'business_id' => $business->id,
            'employee_id' => $employee->id,
            'name' => 'Corte y peinado',
        ]);
    }

    /** @test */
    public function test_a_service_cannot_be_assigned_to_an_employee_from_another_business()
    {
        [$owner, $business] = $this->createIndependentBusiness();
        $category = Category::factory()->create();

        $otherBusiness = Business::create([
            'name' => 'Otro Salón',
            'slug' => 'otro-salon',
            'type' => 'salon',
            'phone' => '+584121111111',
            'address' => 'Otra dirección',
        ]);

        $foreignEmployee = Employee::factory()->create([
            'business_id' => $otherBusiness->id,
        ]);

        $this->actingAs($owner, 'sanctum')
            ->postJson('/api/services', [
                'name' => 'Servicio inválido',
                'category_id' => $category->id,
                'employee_id' => $foreignEmployee->id,
                'price' => 20,
                'duration_minutes' => 60,
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors('employee_id');

        $this->assertDatabaseMissing('services', [
            'business_id' => $business->id,
            'name' => 'Servicio inválido',
        ]);
    }

    /** @test */
    public function test_settlements_are_blocked_for_independent_businesses()
    {
        [$owner] = $this->createIndependentBusiness();

        $this->actingAs($owner, 'sanctum')
            ->getJson('/api/settlements')
            ->assertStatus(403);

        $this->actingAs($owner, 'sanctum')
            ->getJson('/api/settlements/preview?period=day')
            ->assertStatus(403);

        $this->actingAs($owner, 'sanctum')
            ->postJson('/api/settlements', [
                'period_type' => 'day',
                'date' => now()->toDateString(),
            ])
            ->assertStatus(403);
    }

    /**
     * @return array{0: User, 1: Business, 2: Employee}
     */
    private function createIndependentBusiness(): array
    {
        $business = Business::create([
            'name' => 'Ana Beauty Studio',
            'slug' => 'ana-beauty-studio',
            'type' => 'independent',
            'phone' => '+584120000000',
            'address' => 'Dirección principal',
        ]);

        $owner = User::factory()->create([
            'name' => 'Ana Independiente',
            'business_id' => $business->id,
            'role' => 'owner',
            'email' => 'ana@getbela.com',
        ]);

        $employee = Employee::create([
            'business_id' => $business->id,
            'user_id' => $owner->id,
            'name' => $owner->name,
            'specialty' => null,
            'phone' => $business->phone,
            'commission_percentage' => null,
            'is_active' => true,
        ]);

        return [$owner, $business, $employee];
    }
}
