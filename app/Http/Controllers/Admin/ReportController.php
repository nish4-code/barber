<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    public function bookingsCsv(Request $request): StreamedResponse
    {
        $validated = $request->validate([
            'from' => ['nullable', 'date_format:Y-m-d'],
            'to' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:from'],
        ]);

        $bookings = Booking::query()
            ->with('service')
            ->when($validated['from'] ?? null, fn ($query, $from) => $query->whereDate('starts_at', '>=', $from))
            ->when($validated['to'] ?? null, fn ($query, $to) => $query->whereDate('starts_at', '<=', $to))
            ->orderBy('starts_at');

        return response()->streamDownload(function () use ($bookings) {
            $output = fopen('php://output', 'w');
            fwrite($output, "\xEF\xBB\xBF");
            fputcsv($output, ['ID', 'Fecha', 'Hora', 'Cliente', 'Telefono', 'Correo', 'Servicio', 'Precio', 'Estado']);

            $bookings->chunk(200, function ($chunk) use ($output) {
                foreach ($chunk as $booking) {
                    fputcsv($output, [
                        $booking->id,
                        $booking->starts_at->format('Y-m-d'),
                        $booking->starts_at->format('H:i'),
                        $booking->customer_name,
                        $booking->customer_phone,
                        $booking->customer_email,
                        $booking->service->name,
                        $booking->service->price,
                        $booking->status->value,
                    ]);
                }
            });

            fclose($output);
        }, 'reservas-'.now()->format('Y-m-d').'.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
    }
}
