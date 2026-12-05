<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\ShopSetting;
use App\Services\DashboardReport;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    public function summary(Request $request, DashboardReport $report): JsonResponse
    {
        [$from, $to] = $this->resolveRange($request);

        return response()->json([
            'data' => $report->buildRange($from, $to),
        ]);
    }

    public function pdf(Request $request, DashboardReport $report): Response
    {
        [$from, $to] = $this->resolveRange($request);

        $pdf = Pdf::loadView('reports.summary', [
            'report' => $report->buildRange($from, $to),
            'shop' => ShopSetting::query()->first(),
            'generatedAt' => CarbonImmutable::now(),
        ])->setPaper('a4', 'portrait');

        $filename = sprintf('reporte-barberia-%s-a-%s.pdf', $from->format('Y-m-d'), $to->format('Y-m-d'));

        if ($request->boolean('inline')) {
            return $pdf->stream($filename);
        }

        return $pdf->download($filename);
    }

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
            fputcsv($output, ['ID', 'Fecha', 'Hora', 'Cliente', 'Telefono', 'Correo', 'Servicio', 'Precio', 'Estado', 'Observaciones']);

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
                        $booking->final_price ?? $booking->service->price,
                        $booking->status->value,
                        $booking->notes,
                    ]);
                }
            });

            fclose($output);
        }, 'reservas-'.now()->format('Y-m-d').'.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    private function resolveRange(Request $request): array
    {
        $validated = $request->validate([
            'from' => ['nullable', 'date_format:Y-m-d'],
            'to' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:from'],
        ]);

        $to = isset($validated['to'])
            ? CarbonImmutable::parse($validated['to'])->endOfDay()
            : CarbonImmutable::today()->endOfDay();

        $from = isset($validated['from'])
            ? CarbonImmutable::parse($validated['from'])->startOfDay()
            : $to->subDays(29)->startOfDay();

        return [$from, $to];
    }
}
