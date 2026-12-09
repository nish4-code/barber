<?php

namespace App\Http\Controllers\Platform;

use App\Http\Controllers\Controller;
use App\Models\Tenant;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Str;

class TenantReceiptController extends Controller
{
    public function __invoke(Request $request, Tenant $tenant): Response
    {
        $validated = $request->validate([
            'format' => ['nullable', 'string', 'in:a4,ticket'],
            'amount' => ['nullable', 'numeric', 'min:0', 'max:999999.99'],
            'currency' => ['nullable', 'string', 'max:8'],
            'period' => ['nullable', 'string', 'max:120'],
            'concept' => ['nullable', 'string', 'max:160'],
            'payment_method' => ['nullable', 'string', 'max:60'],
            'notes' => ['nullable', 'string', 'max:300'],
        ]);

        $format = $validated['format'] ?? 'a4';
        $issuedAt = CarbonImmutable::now();
        $amount = isset($validated['amount'])
            ? (float) $validated['amount']
            : (float) ($tenant->billing_amount ?? 0);
        $currency = trim((string) ($validated['currency'] ?? $tenant->billing_currency ?? 'S/')) ?: 'S/';
        $period = trim((string) ($validated['period'] ?? '')) ?: Str::ucfirst($issuedAt->locale('es')->translatedFormat('F Y'));
        $concept = trim((string) ($validated['concept'] ?? '')) ?: 'Suscripción de plataforma · Plan '.Str::ucfirst($tenant->plan ?: 'estándar');
        $paymentMethod = trim((string) ($validated['payment_method'] ?? '')) ?: 'Transferencia';
        $notes = trim((string) ($validated['notes'] ?? ''));

        $receiptNumber = sprintf(
            'REC-%s-%s',
            $issuedAt->format('Ymd'),
            Str::upper(Str::substr($tenant->id, -4))
        );

        $logoPath = public_path('barberflow-mark.svg');
        $logoDataUri = is_file($logoPath)
            ? 'data:image/svg+xml;base64,'.base64_encode((string) file_get_contents($logoPath))
            : null;

        $data = [
            'platformName' => 'BarberFlow',
            'platformSubtitle' => 'Plataforma de gestión y reservas',
            'logoDataUri' => $logoDataUri,
            'receiptNumber' => $receiptNumber,
            'issuedAt' => $issuedAt,
            'tenant' => $tenant,
            'amount' => $amount,
            'formattedAmount' => $currency.' '.number_format($amount, 2, '.', ','),
            'currency' => $currency,
            'period' => $period,
            'concept' => $concept,
            'paymentMethod' => $paymentMethod,
            'notes' => $notes,
        ];

        $view = $format === 'ticket' ? 'platform.receipt-ticket' : 'platform.receipt-a4';
        $pdf = Pdf::loadView($view, $data);

        if ($format === 'ticket') {
            $pdf->setPaper([0, 0, 226.77, 520], 'portrait');
        } else {
            $pdf->setPaper('a4', 'portrait');
        }

        $filename = sprintf('constancia-%s-%s-%s.pdf', $tenant->slug, $format, $issuedAt->format('Ymd'));

        if ($request->boolean('inline')) {
            return $pdf->stream($filename);
        }

        return $pdf->download($filename);
    }
}
