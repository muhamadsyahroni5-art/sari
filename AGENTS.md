<laravel-boost-guidelines>
=== foundation rules ===

# Laravel Boost Guidelines

The Laravel Boost guidelines are specifically curated by Laravel maintainers for this application. These guidelines should be followed closely to ensure the best experience when building Laravel applications.

## Foundational Context

This application is a Laravel application and its main Laravel ecosystems package & versions are below. You are an expert with them all. Ensure you abide by these specific packages & versions.

- php - 8.2
- inertiajs/inertia-laravel (INERTIA_LARAVEL) - v2
- laravel/framework (LARAVEL) - v12
- laravel/prompts (PROMPTS) - v0
- tightenco/ziggy (ZIGGY) - v2
- laravel/boost (BOOST) - v2
- laravel/mcp (MCP) - v0
- laravel/pail (PAIL) - v1
- laravel/pint (PINT) - v1
- laravel/sail (SAIL) - v1
- pestphp/pest (PEST) - v3
- phpunit/phpunit (PHPUNIT) - v11
- @inertiajs/react (INERTIA_REACT) - v2
- react (REACT) - v19
- tailwindcss (TAILWINDCSS) - v4
- eslint (ESLINT) - v9
- prettier (PRETTIER) - v3

## Skills Activation

This project has domain-specific skills available in `**/skills/**`. You MUST activate the relevant skill whenever you work in that domain—don't wait until you're stuck.

## Conventions

- You must follow all existing code conventions used in this application. When creating or editing a file, check sibling files for the correct structure, approach, and naming.
- Use descriptive names for variables and methods. For example, `isRegisteredForDiscounts`, not `discount()`.
- Check for existing components to reuse before writing a new one.
- Every timestamp display must use `import { formatDate, formatDateTime } from '@/lib/utils';` — use `formatDateTime` for full datetime, `formatDate` for date-only display, and `formatTime` for time-only. Jangan pernah render `created_at` / `updated_at` / timestamp mentah secara langsung.

## Ponytail & Template Reuse (STICKY RULES)

- ALWAYS develop in **Ponytail mode** (lazy = efficient): stop at the first sufficient solution — stdlib/native/installed-dependency first, one-line solutions over boilerplate, no speculative abstractions, shortest working diff, minimal explanations.
- For EVERY new feature/module, **always copy the existing project template/pattern** before writing anything new. Check sibling files and reuse existing shared components first (e.g. `ConfirmDialog`, `EmptyState`, `FlashMessages`, `AppLayout`, `ui/*` components, `lib/utils`). Never invent a new pattern when a working one already exists.
- Never add a new dependency for something a few lines of existing code can do.

## Verification Scripts

- Do not create verification scripts or tinker when tests cover that functionality and prove they work. Unit and feature tests are more important.

## Application Structure & Architecture

- Stick to existing directory structure; don't create new base folders without approval.
- Do not change the application's dependencies without approval.

## Frontend Bundling

- If the user doesn't see a frontend change reflected in the UI, it could mean they need to run `npm run build`, `npm run dev`, or `composer run dev`. Ask them.

## Documentation Files

- You must only create documentation files if explicitly requested by the user.

## Replies

- Be concise in your explanations - focus on what's important rather than explaining obvious details.

=== boost rules ===

# Laravel Boost

## Tools

- Laravel Boost is an MCP server with tools designed specifically for this application. Prefer Boost tools over manual alternatives like shell commands or file reads.
- Use `database-query` to run read-only queries against the database instead of writing raw SQL in tinker.
- Use `database-schema` to inspect table structure before writing migrations or models.
- Use `get-absolute-url` to resolve the correct scheme, domain, and port for project URLs. Always use this before sharing a URL with the user.
- Use `browser-logs` to read browser logs, errors, and exceptions. Only recent logs are useful, ignore old entries.

## Searching Documentation (IMPORTANT)

- Always use `search-docs` before making code changes. Do not skip this step. It returns version-specific docs based on installed packages automatically.
- Pass a `packages` array to scope results when you know which packages are relevant.
- Use multiple broad, topic-based queries: `['rate limiting', 'routing rate limiting', 'routing']`. Expect the most relevant results first.
- Do not add package names to queries because package info is already shared. Use `test resource table`, not `filament 4 test resource table`.

### Search Syntax

1. Use words for auto-stemmed AND logic: `rate limit` matches both "rate" AND "limit".
2. Use `"quoted phrases"` for exact position matching: `"infinite scroll"` requires adjacent words in order.
3. Combine words and phrases for mixed queries: `middleware "rate limit"`.
4. Use multiple queries for OR logic: `queries=["authentication", "middleware"]`.

## Artisan

- Run Artisan commands directly via the command line (e.g., `php artisan route:list`). Use `php artisan list` to discover available commands and `php artisan [command] --help` to check parameters.
- Inspect routes with `php artisan route:list`. Filter with: `--method=GET`, `--name=users`, `--path=api`, `--except-vendor`, `--only-vendor`.
- Read configuration values using dot notation: `php artisan config:show app.name`, `php artisan config:show database.default`. Or read config files directly from the `config/` directory.

## Tinker

- Execute PHP in app context for debugging and testing code. Do not create models without user approval, prefer tests with factories instead. Prefer existing Artisan commands over custom tinker code.
- Always use single quotes to prevent shell expansion: `php artisan tinker --execute 'Your::code();'`
  - Double quotes for PHP strings inside: `php artisan tinker --execute 'User::where("active", true)->count();'`

=== php rules ===

# PHP

- Always use curly braces for control structures, even for single-line bodies.
- Use PHP 8 constructor property promotion: `public function __construct(public GitHub $github) { }`. Do not leave empty zero-parameter `__construct()` methods unless the constructor is private.
- Use explicit return type declarations and type hints for all method parameters: `function isAccessible(User $user, ?string $path = null): bool`
- Use TitleCase for Enum keys: `FavoritePerson`, `BestLake`, `Monthly`.
- Prefer PHPDoc blocks over inline comments. Only add inline comments for exceptionally complex logic.
- Use array shape type definitions in PHPDoc blocks.

=== deployments rules ===

# Deployment

- Laravel can be deployed using [Laravel Cloud](https://cloud.laravel.com/), which is the fastest way to deploy and scale production Laravel applications.

=== tests rules ===

# Test Enforcement

- Every change must be programmatically tested. Write a new test or update an existing test, then run the affected tests to make sure they pass.
- Run the minimum number of tests needed to ensure code quality and speed. Use `php artisan test --compact` with a specific filename or filter.

=== inertia-laravel/core rules ===

# Inertia

- Inertia creates fully client-side rendered SPAs without modern SPA complexity, leveraging existing server-side patterns.
- Components live in `resources/js/pages` (unless specified in `vite.config.js`). Use `Inertia::render()` for server-side routing instead of Blade views.
- ALWAYS use `search-docs` tool for version-specific Inertia documentation and updated code examples.
- IMPORTANT: Activate `inertia-react-development` when working with Inertia client-side patterns.

# Inertia v2

- Use all Inertia features from v1 and v2. Check the documentation before making changes to ensure the correct approach.
- New features: deferred props, infinite scroll, merging props, polling, prefetching, once props, flash data.
- When using deferred props, add an empty state with a pulsing or animated skeleton.

=== laravel/core rules ===

# Do Things the Laravel Way

- Use `php artisan make:` commands to create new files (i.e. migrations, controllers, models, etc.). You can list available Artisan commands using `php artisan list` and check their parameters with `php artisan [command] --help`.
- If you're creating a generic PHP class, use `php artisan make:class`.
- Pass `--no-interaction` to all Artisan commands to ensure they work without user input. You should also pass the correct `--options` to ensure correct behavior.

### Model Creation

- When creating new models, create useful factories and seeders for them too. Ask the user if they need any other things, using `php artisan make:model --help` to check the available options.

## APIs & Eloquent Resources

- For APIs, default to using Eloquent API Resources and API versioning unless existing API routes do not, then you should follow existing application convention.

## URL Generation

- When generating links to other pages, prefer named routes and the `route()` function.

## Testing

- When creating models for tests, use the factories for the models. Check if the factory has custom states that can be used before manually setting up the model.
- Faker: Use methods such as `$this->faker->word()` or `fake()->randomDigit()`. Follow existing conventions whether to use `$this->faker` or `fake()`.
- When creating tests, make use of `php artisan make:test [options] {name}` to create a feature test, and pass `--unit` to create a unit test. Most tests should be feature tests.

## Vite Error

- If you receive an "Illuminate\Foundation\ViteException: Unable to locate file in Vite manifest" error, you can run `npm run build` or ask the user to run `npm run dev` or `composer run dev`.

=== laravel/v12 rules ===

# Laravel 12

- CRITICAL: ALWAYS use `search-docs` tool for version-specific Laravel documentation and updated code examples.
- Since Laravel 11, Laravel has a new streamlined file structure which this project uses.

## Laravel 12 Structure

- In Laravel 12, middleware are no longer registered in `app/Http/Kernel.php`.
- Middleware are configured declaratively in `bootstrap/app.php` using `Application::configure()->withMiddleware()`.
- `bootstrap/app.php` is the file to register middleware, exceptions, and routing files.
- `bootstrap/providers.php` contains application specific service providers.
- The `app/Console/Kernel.php` file no longer exists; use `bootstrap/app.php` or `routes/console.php` for console configuration.
- Console commands in `app/Console/Commands/` are automatically available and do not require manual registration.

## Database

- When modifying a column, the migration must include all of the attributes that were previously defined on the column. Otherwise, they will be dropped and lost.
- Laravel 12 allows limiting eagerly loaded records natively, without external packages: `$query->latest()->limit(10);`.

### Models

- Casts can and likely should be set in a `casts()` method on a model rather than the `$casts` property. Follow existing conventions from other models.

=== pint/core rules ===

# Laravel Pint Code Formatter

- If you have modified any PHP files, you must run `vendor/bin/pint --dirty --format agent` before finalizing changes to ensure your code matches the project's expected style.
- Do not run `vendor/bin/pint --test --format agent`, simply run `vendor/bin/pint --format agent` to fix any formatting issues.

=== pest/core rules ===

## Pest

- This project uses Pest for testing. Create tests: `php artisan make:test --pest {name}`.
- The `{name}` argument should not include the test suite directory. Use `php artisan make:test --pest SomeFeatureTest` instead of `php artisan make:test --pest Feature/SomeFeatureTest`.
- Run tests: `php artisan test --compact` or filter: `php artisan test --compact --filter=testName`.
- Do NOT delete tests without approval.

=== inertia-react/core rules ===

# Inertia + React

- IMPORTANT: Activate `inertia-react-development` when working with Inertia React client-side patterns.

---

## Anchored Summary (Session 1)

### What was completed in this session:

1. **Missing backend endpoints implemented** (7 groups):
   - `ArchiveController`: generateQR (real QR via chillerlan), exportPdf (real PDF via Dompdf)
   - `DigitasiController`: workflow, approveDigitasi, rejectDigitasi
   - `DisposisiController`: edit, cancel
   - `DisposalController`: destroy, transfer
   - `SettingController`: backup (real mysqldump/SQLite copy), restore
   - `MonitoringController`: activities
   - `DashboardController`: pimpinan(), arsip()

2. **20+ React pages** created in `resources/js/pages/`:
   - `Arsip/Backup`, `Arsip/Restore`
   - `Dashboard/Pimpinan`, `Dashboard/Arsip`
   - `Digitalsasi/Workflow`
   - `Disposisi/Edit` (overwrite), `Disposisi/Cancel`
   - `Disposal/Destroy`, `Disposal/Transfer`
   - `Export/QR`, `Export/Pdf`, `Export/Excel`
   - `Monitoring/Activities`, `LoginHistory`
   - `Setting/Backup`

3. **Sidebar updated** with: Pimpinan, Arsip Dashboard; Monitoring section with Audit Trail, Aktivitas User, Riwayat Login; Export submenu

4. **Policy naming fixed**:
   - `DisposalPolicy` → `ArchiveDisposalPolicy`
   - `BorrowPolicy` → `ArchiveBorrowPolicy`
   - AuthServiceProvider updated + seeders fixed

5. **ArchiveTag slug auto-generation** added to `ArchiveTag` model

6. **43 tests** in NewEndpointsTest, **100 total passing** (424 assertions)

7. **SettingController fix**: passes `subject` (Setting model) instead of `null` to `ActivityLogService`

8. **3 packages installed**: `chillerlan/php-qrcode` ^6.0, `openspout/openspout` ^4.28, `dompdf/dompdf` ^3.1

9. **Real implementations (Session 1 update)**:
   - **QR Code**: ArchiveController.generateQr generates SVG QR via chillerlan, renders Inertia page with download/print
   - **PDF Export**: ArchiveController.exportPdf generates real PDF via Dompdf from Blade template, streams inline
   - **Report PDF**: ReportController.exportPdf generates real PDF via Dompdf
   - **Excel Export**: ReportController.exportExcel generates XLSX via OpenSpout, file download response
   - **Backup**: SettingController.backup uses mysqldump (MySQL) or file copy (SQLite), stored in `storage/app/backups/`
   - **Restore**: SettingController.restore restores from last backup file
   - **Login History**: LoginHistoryController with index(), route `admin.monitoring.login-history`, sidebar menu added

10. **Frontend builds successfully**

---

## Anchored Summary (Session 2)

### What was completed in this session:

1. **Role page "undefined" bug fix**: `RoleController.php` hanya select `['id', 'name']` dari permissions — tidak mengirim field `group` ke frontend, sehingga semua permission digabung dalam satu card "undefined". Diperbaiki dengan menambah `'group'` pada select di method `create()` dan `edit()`.

2. **Permission fixes for petugas_pengolah**:
   - `roles.view` — ditambahkan via tinker agar bisa akses halaman roles
   - `storage_locations.create` dan `storage_locations.update` — ditambahkan via tinker agar bisa akses form create/edit lokasi penyimpanan
   - Spatie caching: permission langsung生效 tanpa flush cache, tapi user perlu refresh session

3. **PositionSeeder**: 287 jabatan fungsional dari Wikipedia + 3 jabatan pelaksana (Klerek, Operator, Teknisi) dari KepmenPANRB 11/2024. Semua data sudah terseed (290 records) dan `PositionSeeder::class` sudah terdaftar di `DatabaseSeeder.php`.

4. **`kode_unit` dihapus dari positions**: Migration `2026_06_22_114550_make_kode_unit_nullable_in_positions_table` — drop index agar jabatan bersifat general, tidak terikat unit tertentu. Model, controller, frontend sudah menangani nullable.

5. **Sidebar group merging**: Group "PEMINJAMAN" dan "PENYUSUTAN" digabung menjadi satu group "PEMINJAMAN & PENYUSUTAN" di `app-sidebar.tsx`.

### Key Decisions
- Semua jabatan fungsional lintas kementerian/lembaga tidak perlu unit — `kode_unit = null`
- Kode jabatan: `JF-XXX` (fungsional), `JP-XXX` (pelaksana)
- Permissions Spatie: tidak perlu flush cache setelah grant permission — langsung生效

### Relevant Files
- `resources/js/components/app-sidebar.tsx`: sidebar group PEMINJAMAN & PENYUSUTAN digabung
- `database/migrations/2026_06_22_114550_make_kode_unit_nullable_in_positions_table.php`: drop index kode_unit
- `database/seeders/PositionSeeder.php`: 290 positions tanpa kode_unit
</laravel-boost-guidelines>
