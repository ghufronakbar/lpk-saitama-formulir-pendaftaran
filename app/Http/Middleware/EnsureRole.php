<?php

namespace App\Http\Middleware;

use App\Enums\UserRole;
use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Batasi route untuk peran tertentu. Pemakaian: ->middleware('role:admin').
 */
class EnsureRole
{
    public function handle(Request $request, Closure $next, string $role): Response
    {
        /** @var User|null $user */
        $user = $request->user();

        if ($user === null) {
            abort(401);
        }

        $required = UserRole::tryFrom($role);

        if ($required !== null && $user->getRawOriginal('role') === $required->value) {
            return $next($request);
        }

        abort(403);
    }
}
