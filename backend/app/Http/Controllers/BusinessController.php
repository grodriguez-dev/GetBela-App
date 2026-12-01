<?php

namespace App\Http\Controllers;

use App\Models\Business;
use App\Models\Employee;
use App\Http\Controllers\Controller;
use App\Support\Phone;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class BusinessController extends Controller
{
    public function show($id)
    {
        // Buscamos el negocio junto con sus relaciones clave
        $business = Business::with([
            'services.employee', // Los servicios que ofrece y quién los atiende
            'employees'          // El equipo de trabajo (si es un salón)
        ])
            ->where('is_active', true) // Un negocio suspendido no se muestra al público.
            ->findOrFail($id);

        return response()->json([
            'business' => $business,
            'services' => $business->services,
            'employees' => $business->employees,
        ], 200);
    }

    public function update(Request $request)
    {
        // Normalizamos el teléfono del negocio al formato venezolano (+58XXXXXXXXXX).
        $request->merge([
            'phone' => Phone::normalize($request->input('phone')),
        ]);

        // 1. Validar todos los campos de tu migración
        $request->validate([
            'name'        => 'sometimes|string|max:255',
            'type'        => 'sometimes|in:salon,independent',
            'modality'    => 'sometimes|in:local,domicilio,hibrido',
            'phone'       => ['required', 'string', 'regex:/^\+58\d{10}$/'],
            'address'     => 'required|string|max:255',
            'description' => 'nullable|string',
            'logo'        => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
        ]);

        $user = $request->user();
        if (!$user) {
            return response()->json(['message' => 'No autenticado'], 401);
        }
        $business = $user->business;
        if (!$business && $user->business_id) {
            $business = Business::find($user->business_id);
        }
        if (!$business && $user->business_id) {
            $business = Business::where('id', $user->business_id)->first();
        }
        if (!$business) {
            return response()->json(['message' => 'Negocio no encontrado'], 404);
        }

        // El tipo de negocio define módulos y permisos; no puede cambiarse
        // después del registro para evitar estados inconsistentes.
        if ($request->filled('type') && $request->input('type') !== $business->type) {
            return response()->json([
                'message' => 'El tipo de negocio no puede modificarse después del registro.',
            ], 422);
        }

        $slug = Str::slug($request->name ?? $business->name ?? 'business');

        // 2. Preparar los datos
        $data = $request->only(['name', 'modality', 'phone', 'address', 'description']);
        $data['slug'] = $slug;

        // 3. Lógica del logo
        if ($request->hasFile('logo')) {
            if ($business->logo) {
                Storage::disk('public')->delete($business->logo);
            }
            $path = $request->file('logo')->store('logos', 'public');
            $data['logo'] = $path;
        }

        // 4. Actualizar
        $business->update($data);

        // Un negocio independiente tiene un único empleado que lo representa.
        // Su teléfono siempre se toma del perfil del negocio.
        if ($business->type === 'independent') {
            $this->syncIndependentEmployee($business);
        }

        return response()->json([
            'message' => 'Perfil del negocio actualizado correctamente',
            'business' => $business
        ], 200);
    }

    /**
     * Crea (si falta) o sincroniza el empleado único de un negocio independiente.
     */
    private function syncIndependentEmployee(Business $business): void
    {
        $employee = Employee::where('business_id', $business->id)
            ->orderBy('id')
            ->first();

        if ($employee) {
            $employee->update(['phone' => $business->phone]);

            return;
        }

        $owner = $business->users()->where('role', 'owner')->first();

        Employee::create([
            'business_id' => $business->id,
            'user_id' => $owner?->id,
            'name' => $owner?->name ?? $business->name,
            'specialty' => null,
            'phone' => $business->phone,
            'commission_percentage' => null,
            'is_active' => true,
        ]);
    }
}
