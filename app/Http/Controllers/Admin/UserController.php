<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Position;
use App\Models\Unit;
use App\Models\User;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Spatie\Permission\Models\Role;

class UserController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLog,
    ) {}

    public function index()
    {
        $query = User::select(['id', 'name', 'nip', 'email', 'kode_unit', 'position_id', 'is_active', 'created_at'])
            ->with(['unit' => fn ($q) => $q->select(['kode_unit', 'nama_unit']), 'position' => fn ($q) => $q->select(['id', 'nama_jabatan']), 'roles' => fn ($q) => $q->select(['id', 'name'])]);

        if ($search = request('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('nip', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        $users = $query->orderBy('name')->paginate(20)->withQueryString();

        $userStats = User::selectRaw('
            count(*) as total,
            sum(case when is_active = 1 then 1 else 0 end) as active,
            sum(case when is_active = 0 then 1 else 0 end) as inactive
        ')->first();

        $stats = [
            'total' => (int) ($userStats->total ?? 0),
            'active' => (int) ($userStats->active ?? 0),
            'inactive' => (int) ($userStats->inactive ?? 0),
            'roles' => Role::count(),
        ];

        return Inertia::render('admin/users/index', [
            'users' => $users,
            'stats' => $stats,
            'filters' => request()->only('search'),
        ]);
    }

    public function create()
    {
        return Inertia::render('admin/users/create', [
            'roles' => Role::all(['id', 'name']),
            'units' => Unit::where('status', 'aktif')->get(['kode_unit', 'nama_unit']),
            'positions' => Position::orderBy('nama_jabatan')->get(['id', 'nama_jabatan']),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'nip' => 'nullable|string|max:30|unique:users,nip',
            'pangkat' => 'nullable|string|max:100',
            'telepon' => 'nullable|string|max:20',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:8',
            'kode_unit' => 'nullable|exists:units,kode_unit',
            'position_id' => 'nullable|exists:positions,id',
            'role' => 'required|exists:roles,name',
            'is_active' => 'nullable|boolean',
        ]);

        $user = User::create([
            'name' => $data['name'],
            'nip' => $data['nip'] ?? null,
            'pangkat' => $data['pangkat'] ?? null,
            'telepon' => $data['telepon'] ?? null,
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'kode_unit' => $data['kode_unit'] ?? null,
            'position_id' => $data['position_id'] ?? null,
            'is_active' => $data['is_active'] ?? true,
        ]);
        $user->assignRole($data['role']);

        $this->activityLog->log('create', 'users', $user);

        return redirect()->route('admin.users.index')
            ->with('success', 'User berhasil ditambahkan');
    }

    public function edit(User $user)
    {
        $user->load('roles');

        return Inertia::render('admin/users/edit', [
            'user' => $user,
            'roles' => Role::all(['id', 'name']),
            'units' => Unit::where('status', 'aktif')->get(['kode_unit', 'nama_unit']),
            'positions' => Position::orderBy('nama_jabatan')->get(['id', 'nama_jabatan']),
        ]);
    }

    public function update(Request $request, User $user)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'nip' => 'nullable|string|max:30|unique:users,nip,'.$user->id,
            'pangkat' => 'nullable|string|max:100',
            'telepon' => 'nullable|string|max:20',
            'email' => 'required|email|unique:users,email,'.$user->id,
            'kode_unit' => 'nullable|exists:units,kode_unit',
            'position_id' => 'nullable|exists:positions,id',
            'role' => 'required|exists:roles,name',
            'is_active' => 'boolean',
        ]);

        $user->update($data);
        $user->syncRoles([$data['role']]);

        $this->activityLog->log('update', 'users', $user);

        return redirect()->route('admin.users.index')
            ->with('success', 'User berhasil diperbarui');
    }

    public function destroy(User $user)
    {
        $this->activityLog->log('delete', 'users', $user);
        $user->delete();

        return redirect()->route('admin.users.index')
            ->with('success', 'User berhasil dihapus');
    }

    public function activate(User $user)
    {
        $user->update(['is_active' => true]);
        $this->activityLog->log('activate', 'users', $user);

        return back()->with('success', 'User diaktifkan');
    }

    public function deactivate(User $user)
    {
        $user->update(['is_active' => false]);
        $this->activityLog->log('deactivate', 'users', $user);

        return back()->with('success', 'User dinonaktifkan');
    }

    public function resetPassword(User $user)
    {
        $password = Str::random(12);
        $user->update(['password' => Hash::make($password)]);
        $this->activityLog->log('reset_password', 'users', $user);

        return back()->with('success', 'Password baru: '.$password);
    }
}
