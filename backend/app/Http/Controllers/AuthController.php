<?php

namespace App\Http\Controllers;

use App\Models\Business;
use App\Models\Employee;
use App\Models\User;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8|confirmed',

            // Campos requeridos SOLO si se registra como dueño de negocio
            'business_name' => 'required|string|max:255',
            'business_type' => 'required|in:salon,independent',
            'modality' => 'required|in:local,domicilio,hibrido',
        ]);

        [$user, $business] = DB::transaction(function () use ($request) {
            $business = Business::create([
                'name' => $request->business_name,
                'slug' => Str::slug($request->business_name),
                'type' => $request->business_type,
                'modality' => $request->modality ?? 'local',
            ]);

            // Creamos el usuario vinculándolo al negocio (si aplica)
            $user = User::create([
                'name' => $request->name,
                'email' => $request->email,
                'password' => Hash::make($request->password),
                'role' => 'owner',
                'business_id' => $business->id,
            ]);

            // Un estilista independiente es su propio empleado: se crea un único
            // registro a su nombre para que servicios y citas tengan estilista.
            if ($request->business_type === 'independent') {
                Employee::create([
                    'business_id' => $business->id,
                    'user_id' => $user->id,
                    'name' => $request->name,
                    'specialty' => null,
                    'phone' => $business->phone,
                    'commission_percentage' => null,
                    'is_active' => true,
                ]);
            }

            return [$user, $business];
        });

        return response()->json([
            'message' => 'Registro completado con éxito en GetBela',
            'data' => [
                'user' => $user,
                'business' => $business,
            ],
        ], 201);
    }

    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|string|email',
            'password' => 'required|string',
        ]);

        $email = strtolower(trim($request->input('email')));
        $password = trim((string) $request->input('password'));

        $user = User::whereRaw('LOWER(email) = ?', [$email])->first();

        if (! $user || ! Auth::guard('web')->attempt(['email' => $email, 'password' => $password])) {
            return response()->json([
                'message' => 'Credenciales incorrectas',
            ], 401);
        }

        $user = User::whereRaw('LOWER(email) = ?', [$email])->firstOrFail();

        $user->load('business');

        // Bloqueamos el acceso si el negocio del usuario está suspendido.
        if (
            in_array($user->role, ['owner', 'employee'], true)
            && $user->business
            && ! $user->business->is_active
        ) {
            return response()->json([
                'message' => 'El acceso de este negocio está suspendido. Contacta al administrador de GetBela.',
            ], 403);
        }

        // 4. Crear el token de acceso usando Sanctum
        // El nombre del token puede ser cualquier string, ej: 'auth_token'
        $token = $user->createToken('auth_token')->plainTextToken;

        // 5. Retornar el token y los datos del usuario (¡incluyendo su rol!)
        return response()->json([
            'message' => 'Inicio de sesión exitoso',
            'access_token' => $token,
            'token_type' => 'Bearer',
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
                'business' => $user->business,
            ],
        ]);
    }

    public function forgotPassword(Request $request)
    {
        $request->validate(
            ['email' => 'required|string|email|max:255'],
            [
                'email.required' => 'Ingresa tu correo electrónico.',
                'email.email' => 'Ingresa un correo electrónico válido.',
            ]
        );

        $email = strtolower(trim((string) $request->input('email')));

        $status = Password::sendResetLink(['email' => $email]);

        if ($status === Password::RESET_THROTTLED) {
            return response()->json([
                'message' => 'Espera un minuto antes de solicitar otro enlace.',
            ], 429);
        }

        // Respuesta siempre genérica para no revelar qué correos están registrados.
        return response()->json([
            'message' => 'Si el correo está registrado, te enviamos un enlace para restablecer tu contraseña.',
        ]);
    }

    public function resetPassword(Request $request)
    {
        $data = $request->validate(
            [
                'token' => 'required|string',
                'email' => 'required|string|email|max:255',
                'password' => 'required|string|min:8|confirmed',
            ],
            [
                'token.required' => 'El enlace de recuperación no es válido.',
                'email.required' => 'Ingresa tu correo electrónico.',
                'email.email' => 'Ingresa un correo electrónico válido.',
                'password.required' => 'Ingresa tu nueva contraseña.',
                'password.min' => 'La contraseña debe tener al menos 8 caracteres.',
                'password.confirmed' => 'Las contraseñas no coinciden.',
            ]
        );

        $status = Password::reset(
            [
                'token' => $data['token'],
                'email' => strtolower(trim((string) $data['email'])),
                'password' => $data['password'],
            ],
            function (User $user, string $password) {
                $user->forceFill([
                    'password' => Hash::make($password),
                    'remember_token' => Str::random(60),
                ])->save();

                // Cerramos las sesiones/tokens abiertos en otros dispositivos.
                $user->tokens()->delete();

                event(new PasswordReset($user));
            }
        );

        if ($status !== Password::PASSWORD_RESET) {
            return response()->json([
                'message' => 'El enlace para restablecer la contraseña no es válido o ya venció.',
                'errors' => [
                    'email' => ['El enlace para restablecer la contraseña no es válido o ya venció.'],
                ],
            ], 422);
        }

        return response()->json([
            'message' => 'Contraseña actualizada. Ya puedes iniciar sesión.',
        ]);
    }

    public function logout(Request $request)
    {
        auth()->guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json([
            'message' => 'Sesión cerrada correctamente en GetBela. Token destruido.',
        ], 200);
    }
}
