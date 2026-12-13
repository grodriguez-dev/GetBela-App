<?php

namespace App\Providers;

use App\Models\Appointment;
use App\Models\User;
use App\Observers\AppointmentObserver;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Appointment::observe(AppointmentObserver::class);

        ResetPassword::createUrlUsing(function (User $user, string $token) {
            return rtrim((string) config('app.frontend_url'), '/')
                .'/reset-password/'.$token
                .'?email='.urlencode($user->getEmailForPasswordReset());
        });
    }
}
