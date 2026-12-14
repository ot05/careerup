<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

// Lets the request through only if the logged-in user has the given role.
// Usage in routes: ->middleware("role:recruiter")
class EnsureRole
{
    public function handle(Request $request, Closure $next, string $role)
    {
        if ($request->user() == null || $request->user()->role != $role) {
            abort(403, "You do not have access to this action.");
        }

        return $next($request);
    }
}
