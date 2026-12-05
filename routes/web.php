<?php

use App\Http\Controllers\Admin;
use App\Http\Controllers\Auth\AdminAuthController;
use App\Http\Controllers\AvailabilityController;
use App\Http\Controllers\BookingController;
use App\Http\Controllers\LandingPageController;
use App\Http\Controllers\LoyaltyCheckController;
use App\Http\Controllers\StorageMediaController;
use Illuminate\Support\Facades\Route;

Route::get('/', LandingPageController::class)->name('landing');
Route::get('/media/{path}', StorageMediaController::class)->where('path', '.*')->name('media.show');

Route::get('/admin/{any?}', fn () => view('admin'))->where('any', '.*')->name('admin');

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
});
