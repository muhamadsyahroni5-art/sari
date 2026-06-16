<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\LoginHistory;
use Inertia\Inertia;

class LoginHistoryController extends Controller
{
    public function index()
    {
        $loginHistory = LoginHistory::with('user')
            ->orderBy('login_at', 'desc')
            ->paginate(50);

        return Inertia::render('admin/monitoring/login-history', [
            'loginHistory' => $loginHistory,
        ]);
    }
}
