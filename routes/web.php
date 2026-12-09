<?php

use App\Http\Controllers\Admin;
use App\Http\Controllers\Auth\AdminAuthController;
use App\Http\Controllers\AvailabilityController;
use App\Http\Controllers\BookingController;
use App\Http\Controllers\LandingPageController;
use App\Http\Controllers\LoyaltyCheckController;
use App\Http\Controllers\Platform;
use App\Http\Controllers\StorageMediaController;
use Illuminate\Support\Facades\Route;

Route::get('/', LandingPageController::class)->name('landing');
Route::get('/media/{path}', StorageMediaController::class)->where('path', '.*')->name('media.show');

Route::get('/admin/{any?}', fn () => view('admin'))->where('any', '.*')->name('admin');
Route::get('/platform/{any?}', fn () => view('platform'))->where('any', '.*')->name('platform');

Route::prefix('api/v1')->group(function () {
    Route::get('availability', AvailabilityController::class)->name('availability');
    Route::get('loyalty/check', LoyaltyCheckController::class)->middleware('throttle:30,1')->name('loyalty.check');
    Route::post('bookings', [BookingController::class, 'store'])->middleware('throttle:10,1')->name('bookings.store');

    Route::post('admin/login', [AdminAuthController::class, 'login'])->middleware('throttle:10,1')->name('admin.login');

    Route::middleware('admin')->prefix('admin')->name('admin.')->group(function () {
        Route::post('logout', [AdminAuthController::class, 'logout'])->name('logout');
        Route::get('me', [AdminAuthController::class, 'me'])->name('me');
        Route::put('profile', [Admin\ProfileController::class, 'update'])->name('profile.update');
        Route::put('profile/password', [Admin\ProfileController::class, 'updatePassword'])->name('profile.password');
        Route::get('profile/sessions', [Admin\ProfileController::class, 'sessions'])->name('profile.sessions');
        Route::delete('profile/sessions', [Admin\ProfileController::class, 'revokeOtherSessions'])->name('profile.sessions.revoke');
        Route::get('dashboard', Admin\DashboardController::class)->name('dashboard');
        Route::get('calendar', Admin\CalendarController::class)->name('calendar');
        Route::get('search', Admin\SearchController::class)->name('search');
        Route::get('notifications', Admin\NotificationController::class)->name('notifications');
        Route::post('notifications/announcements/read', Admin\AnnouncementReadController::class)->name('notifications.announcements.read');
        Route::get('reports/summary', [Admin\ReportController::class, 'summary'])->name('reports.summary');
        Route::get('reports/pdf', [Admin\ReportController::class, 'pdf'])->name('reports.pdf');
        Route::get('reports/bookings.csv', [Admin\ReportController::class, 'bookingsCsv'])->name('reports.bookings');
        Route::get('settings', [Admin\SettingsController::class, 'show'])->name('settings.show');
        Route::put('settings', [Admin\SettingsController::class, 'update'])->name('settings.update');
        Route::get('business-hours', [Admin\BusinessHourController::class, 'index'])->name('business-hours.index');
        Route::put('business-hours', [Admin\BusinessHourController::class, 'update'])->name('business-hours.update');
        Route::apiResource('blocked-slots', Admin\BlockedSlotController::class)->only(['index', 'store', 'destroy']);
        Route::post('uploads', [Admin\UploadController::class, 'store'])->name('uploads.store');
        Route::post('reorder', Admin\ReorderController::class)->name('reorder');
        Route::apiResource('services', Admin\ServiceController::class)->except('show');
        Route::apiResource('ambience-points', Admin\AmbiencePointController::class)->except('show');
        Route::apiResource('nav-links', Admin\NavLinkController::class)->except('show');
        Route::apiResource('testimonials', Admin\TestimonialController::class)->except('show');
        Route::apiResource('portfolio-items', Admin\PortfolioItemController::class)->except('show');
        Route::apiResource('bookings', Admin\BookingController::class)->only(['index', 'store', 'update', 'destroy']);
        Route::apiResource('customers', Admin\CustomerController::class)->only(['index', 'show', 'update']);
    });

    Route::middleware('super_admin')->prefix('platform')->name('platform.')->group(function () {
        Route::get('reports/summary', [Platform\ReportController::class, 'summary'])->name('reports.summary');
        Route::get('reports/bookings.csv', [Platform\ReportController::class, 'bookingsCsv'])->name('reports.bookings');
        Route::get('tenants/{tenant}/report', [Platform\ReportController::class, 'tenantSummary'])->name('tenants.report');
        Route::get('tenants/{tenant}/receipt', Platform\TenantReceiptController::class)->name('tenants.receipt');
        Route::get('tenants/{tenant}/customers', [Platform\TenantDataController::class, 'customers'])->name('tenants.customers');
        Route::get('tenants/{tenant}/bookings', [Platform\TenantDataController::class, 'bookings'])->name('tenants.bookings');
        Route::get('tenants/{tenant}/users', [Platform\TenantUserController::class, 'index'])->name('tenants.users.index');
        Route::post('tenants/{tenant}/users', [Platform\TenantUserController::class, 'store'])->name('tenants.users.store');
        Route::put('users/{user}', [Platform\TenantUserController::class, 'update'])->name('users.update');
        Route::delete('users/{user}', [Platform\TenantUserController::class, 'destroy'])->name('users.destroy');
        Route::apiResource('tenants', Platform\TenantController::class)->except(['create', 'edit']);
        Route::apiResource('announcements', Platform\AnnouncementController::class)->only(['index', 'store', 'destroy']);
    });
});
