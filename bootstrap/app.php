<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // "role:candidate", "role:recruiter" or "role:admin" in routes/api.php
        $middleware->alias([
            "role" => \App\Http\Middleware\EnsureRole::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // There are no Blade views yet: every error (401, 403, 404, 422 validation...)
        // is returned as JSON so the backend can be tested in the browser or in Postman.
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => true,
        );
    })->create();
