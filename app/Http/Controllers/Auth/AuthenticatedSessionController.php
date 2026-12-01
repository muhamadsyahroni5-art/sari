<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Services\ActivityLogService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;

class AuthenticatedSessionController extends Controller
{
    public function __construct(
        protected ActivityLogService $activityLog,
    ) {}

    /**
     * Show the login page.
     */
    public function create(Request $request): Response
    {
        return Inertia::render('auth/login', [
            'canResetPassword' => Route::has('password.request'),
            'keycloakEnabled' => filled(config('services.keycloak.client_id'))
                && filled(config('services.keycloak.client_secret'))
                && filled(config('services.keycloak.base_url'))
                && filled(config('services.keycloak.redirect')),
            'status' => $request->session()->get('status'),
        ]);
    }

    /**
     * Handle an incoming authentication request.
     */
    public function store(LoginRequest $request): RedirectResponse
    {
        $request->authenticate();

        $request->session()->regenerate();

        $this->activityLog->log('login', 'auth', auth()->user(), 'User logged in: '.auth()->user()?->email);

        return redirect()->intended(route('dashboard', absolute: false));
    }
}
