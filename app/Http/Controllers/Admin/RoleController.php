<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RoleController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLog,
    ) {}

    public function index()
    {
        $roles = Role::withCount(['permissions', 'users'])
            ->orderBy('name')
            ->paginate(20)->withQueryString();

        $stats = [
            'total_roles' => Role::count(),
            'total_permissions' => Permission::count(),
        ];

        return Inertia::render('admin/roles/index', [
            'roles' => $roles,
            'stats' => $stats,
        ]);
    }

    public function create()
    {
        return Inertia::render('admin/roles/create', [
            'permissions' => Permission::orderBy('name')->get(['id', 'name', 'group']),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255|unique:roles,name',
            'permissions' => 'array',
            'permissions.*' => 'exists:permissions,id',
        ]);

        $role = Role::create(['name' => $data['name']]);
        $role->syncPermissions($data['permissions'] ?? []);
        $this->activityLog->log('create', 'roles', $role);

        return redirect()->route('admin.roles.index')
            ->with('success', 'Role berhasil ditambahkan');
    }

    public function edit(Role $role)
    {
        $role->load('permissions');

        return Inertia::render('admin/roles/edit', [
            'role' => $role,
            'permissions' => Permission::orderBy('name')->get(['id', 'name', 'group']),
        ]);
    }

    public function update(Request $request, Role $role)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255|unique:roles,name,'.$role->id,
            'permissions' => 'array',
            'permissions.*' => 'exists:permissions,id',
        ]);

        $role->update(['name' => $data['name']]);
        $role->syncPermissions($data['permissions'] ?? []);
        $this->activityLog->log('update', 'roles', $role);

        return redirect()->route('admin.roles.index')
            ->with('success', 'Role berhasil diperbarui');
    }

    public function destroy(Role $role)
    {
        if ($role->users()->count() > 0) {
            return back()->with('error', 'Role masih digunakan oleh user');
        }

        $this->activityLog->log('delete', 'roles', $role);
        $role->delete();

        return redirect()->route('admin.roles.index')
            ->with('success', 'Role berhasil dihapus');
    }
}
