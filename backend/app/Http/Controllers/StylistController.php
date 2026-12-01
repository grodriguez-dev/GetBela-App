<?php

namespace App\Http\Controllers;

use App\Models\Business;
use App\Models\Employee;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class StylistController extends Controller
{
    /**
     * Devuelve el empleado único del estilista independiente autenticado.
     */
    public function show()
    {
        $business = $this->independentBusiness();

        if (!$business) {
            return $this->forbiddenResponse();
        }

        return response()->json([
            'stylist' => $this->resolveStylist($business),
        ], 200);
    }

    /**
     * Actualiza solo los datos propios del estilista: nombre, tipo y comisión.
     * El teléfono se sincroniza desde el perfil del negocio.
     */
    public function update(Request $request)
    {
        $business = $this->independentBusiness();

        if (!$business) {
            return $this->forbiddenResponse();
        }

        $data = $request->validate([
            'name' => 'required|string|max:255',
            'specialty' => 'nullable|string|max:255',
            'commission_percentage' => 'nullable|numeric|min:0|max:100',
        ]);

        $stylist = $this->resolveStylist($business);
        $stylist->update($data);

        return response()->json([
            'message' => 'Configuración de estilista actualizada correctamente.',
            'stylist' => $stylist,
        ], 200);
    }

    private function independentBusiness(): ?Business
    {
        $business = Auth::user()?->business;

        return $business && $business->type === 'independent' ? $business : null;
    }

    private function resolveStylist(Business $business): Employee
    {
        $employee = Employee::where('business_id', $business->id)
            ->orderBy('id')
            ->first();

        if ($employee) {
            return $employee;
        }

        $owner = $business->users()->where('role', 'owner')->first();

        return Employee::create([
            'business_id' => $business->id,
            'user_id' => $owner?->id,
            'name' => $owner?->name ?? $business->name,
            'specialty' => null,
            'phone' => $business->phone,
            'commission_percentage' => null,
            'is_active' => true,
        ]);
    }

    private function forbiddenResponse()
    {
        return response()->json([
            'message' => 'La configuración de estilista solo está disponible para negocios independientes.',
        ], 403);
    }
}
