<?php

namespace App\Providers;

use App\Actions\Fortify\ResetUserPassword;
use App\Http\Controllers\Auth\PasswordResetLinkController;
use App\Http\Responses\LoginResponse;
use App\Models\User;
use App\Support\PhoneNumber;
use App\Support\Sanitizer;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Laravel\Fortify\Contracts\LoginResponse as LoginResponseContract;
use Laravel\Fortify\Features;
use Laravel\Fortify\Fortify;
use Laravel\Fortify\Http\Controllers\PasswordResetLinkController as FortifyPasswordResetLinkController;

class FortifyServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(LoginResponseContract::class, LoginResponse::class);
        $this->app->bind(FortifyPasswordResetLinkController::class, PasswordResetLinkController::class);
    }

    public function boot(): void
    {
        $this->configureActions();
        $this->configureAuthentication();
        $this->configureViews();
        $this->configureRateLimiting();
    }

    private function configureActions(): void
    {
        Fortify::resetUserPasswordsUsing(ResetUserPassword::class);
    }

    /**
     * Login admin dengan email ATAU nomor HP di satu kolom (`login`).
     */
    private function configureAuthentication(): void
    {
        Fortify::authenticateUsing(function (Request $request): ?User {
            $user = self::findUserByIdentifier($request->input(Fortify::username()));
            $password = (string) $request->input('password');

            if ($user === null || ! $user->isAdmin()) {
                Hash::make($password);

                return null;
            }

            return Hash::check($password, $user->password) ? $user : null;
        });
    }

    public static function findUserByIdentifier(mixed $identifier): ?User
    {
        $key = self::normalizeIdentifier($identifier);

        if ($key === '') {
            return null;
        }

        return str_contains($key, '@')
            ? User::where('email', $key)->first()
            : User::where('phone', $key)->first();
    }

    public static function normalizeIdentifier(mixed $identifier): string
    {
        $identifier = is_string($identifier) ? trim($identifier) : '';

        return str_contains($identifier, '@')
            ? Sanitizer::email($identifier)
            : PhoneNumber::normalize($identifier);
    }

    private function configureViews(): void
    {
        Fortify::loginView(fn (Request $request) => Inertia::render('auth/login', [
            'canResetPassword' => Features::enabled(Features::resetPasswords()),
            'status' => $request->session()->get('status'),
        ]));

        Fortify::resetPasswordView(fn (Request $request) => Inertia::render('auth/reset-password', [
            'email' => $request->email,
            'token' => $request->route('token'),
            'passwordRules' => Password::defaults()->toPasswordRulesString(),
        ]));

        Fortify::requestPasswordResetLinkView(fn (Request $request) => Inertia::render('auth/forgot-password', [
            'status' => $request->session()->get('status'),
        ]));

        Fortify::confirmPasswordView(fn () => Inertia::render('auth/confirm-password'));
    }

    private function configureRateLimiting(): void
    {
        RateLimiter::for('login', function (Request $request) {
            $identity = self::normalizeIdentifier($request->input(Fortify::username()));

            return Limit::perMinute(5)->by(Str::transliterate($identity.'|'.$request->ip()));
        });
    }
}
