<!DOCTYPE html>
<html lang="es">
    <head>
        <meta charset="utf-8" />
        <title>Constancia de pago {{ $receiptNumber }}</title>
        <style>
            @page {
                size: A4 portrait;
                margin: 18mm 18mm 20mm 18mm;
            }
            * {
                box-sizing: border-box;
            }
            body {
                margin: 0;
                padding: 0;
                font-family: 'DejaVu Sans', sans-serif;
                color: #18181b;
                font-size: 11px;
                line-height: 1.5;
            }
            .header {
                border-bottom: 2px solid #18181b;
                padding-bottom: 16px;
                margin-bottom: 22px;
            }
            .header-table {
                width: 100%;
                border-collapse: collapse;
            }
            .logo-cell {
                width: 54px;
                vertical-align: middle;
            }
            .logo-img {
                width: 46px;
                height: 46px;
            }
            .brand-name {
                font-size: 20px;
                font-weight: bold;
                color: #0a0a0b;
                margin: 0;
                letter-spacing: -0.3px;
            }
            .brand-sub {
                font-size: 10px;
                color: #52525b;
                margin: 2px 0 0 0;
            }
            .receipt-box {
                text-align: right;
                vertical-align: middle;
            }
            .receipt-tag {
                display: inline-block;
                background-color: #0a0a0b;
                color: #d4af37;
                font-size: 9px;
                font-weight: bold;
                letter-spacing: 1px;
                text-transform: uppercase;
                padding: 4px 10px;
                border-radius: 4px;
            }
            .receipt-num {
                font-size: 13px;
                font-weight: bold;
                margin: 6px 0 2px 0;
                color: #0a0a0b;
            }
            .receipt-date {
                font-size: 10px;
                color: #52525b;
                margin: 0;
            }
            .info-grid {
                width: 100%;
                border-collapse: separate;
                border-spacing: 12px 0;
                margin: 0 -12px 24px -12px;
            }
            .info-card {
                width: 50%;
                background-color: #fafafa;
                border: 1px solid #e4e4e7;
                border-radius: 6px;
                padding: 12px 14px;
                vertical-align: top;
            }
            .info-label {
                font-size: 8.5px;
                text-transform: uppercase;
                letter-spacing: 0.8px;
                color: #71717a;
                font-weight: bold;
                margin: 0 0 6px 0;
            }
            .info-title {
                font-size: 13px;
                font-weight: bold;
                color: #0a0a0b;
                margin: 0 0 4px 0;
            }
            .info-line {
                font-size: 10px;
                color: #3f3f46;
                margin: 2px 0;
            }
            .items-table {
                width: 100%;
                border-collapse: collapse;
                margin-bottom: 20px;
            }
            .items-table th {
                background-color: #0a0a0b;
                color: #ffffff;
                font-size: 9.5px;
                text-transform: uppercase;
                letter-spacing: 0.6px;
                text-align: left;
                padding: 10px 12px;
            }
            .items-table th.right,
            .items-table td.right {
                text-align: right;
            }
            .items-table td {
                padding: 14px 12px;
                border-bottom: 1px solid #e4e4e7;
                vertical-align: top;
            }
            .concept-title {
                font-weight: bold;
                color: #0a0a0b;
                font-size: 11.5px;
            }
            .concept-sub {
                font-size: 9.5px;
                color: #71717a;
                margin-top: 3px;
            }
            .total-wrap {
                width: 100%;
                border-collapse: collapse;
                margin-bottom: 26px;
            }
            .total-box {
                width: 240px;
                background-color: #0a0a0b;
                color: #ffffff;
                border-radius: 6px;
                padding: 14px 16px;
            }
            .total-label {
                font-size: 9px;
                text-transform: uppercase;
                letter-spacing: 0.8px;
                color: #d4af37;
                margin: 0 0 4px 0;
            }
            .total-value {
                font-size: 20px;
                font-weight: bold;
                margin: 0;
                color: #ffffff;
            }
            .status-pill {
                display: inline-block;
                margin-top: 8px;
                background-color: #166534;
                color: #dcfce7;
                font-size: 8.5px;
                font-weight: bold;
                text-transform: uppercase;
                letter-spacing: 0.8px;
                padding: 3px 8px;
                border-radius: 999px;
            }
            .notes-box {
                background-color: #fafafa;
                border-left: 3px solid #d4af37;
                padding: 10px 14px;
                margin-bottom: 24px;
                font-size: 10px;
                color: #3f3f46;
            }
            .disclaimer {
                border-top: 1px solid #e4e4e7;
                padding-top: 14px;
                font-size: 9px;
                color: #71717a;
                text-align: center;
                line-height: 1.6;
            }
        </style>
    </head>
    <body>
        <div class="header">
            <table class="header-table">
                <tr>
                    @if ($logoDataUri)
                        <td class="logo-cell">
                            <img src="{{ $logoDataUri }}" alt="{{ $platformName }}" class="logo-img" />
                        </td>
                    @endif
                    <td style="padding-left: 10px; vertical-align: middle;">
                        <p class="brand-name">{{ $platformName }}</p>
                        <p class="brand-sub">{{ $platformSubtitle }}</p>
                    </td>
                    <td class="receipt-box">
                        <span class="receipt-tag">Constancia de pago</span>
                        <p class="receipt-num">{{ $receiptNumber }}</p>
                        <p class="receipt-date">Emitido el {{ $issuedAt->format('d/m/Y H:i') }}</p>
                    </td>
                </tr>
            </table>
        </div>

        <table class="info-grid">
            <tr>
                <td class="info-card">
                    <p class="info-label">Recibido de</p>
                    <p class="info-title">{{ $tenant->name }}</p>
                    <p class="info-line">Subdominio: {{ $tenant->slug }}.{{ config('tenancy.base_domain') }}</p>
                    @if ($tenant->custom_domain)
                        <p class="info-line">Dominio: {{ $tenant->custom_domain }}</p>
                    @endif
                </td>
                <td class="info-card">
                    <p class="info-label">Detalle del pago</p>
                    <p class="info-line"><strong>Periodo:</strong> {{ $period }}</p>
                    <p class="info-line"><strong>Plan:</strong> {{ $tenant->plan ?: 'Estándar' }}</p>
                    <p class="info-line"><strong>Medio de pago:</strong> {{ $paymentMethod }}</p>
                </td>
            </tr>
        </table>

        <table class="items-table">
            <thead>
                <tr>
                    <th>Descripción</th>
                    <th>Periodo</th>
                    <th class="right">Importe</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>
                        <div class="concept-title">{{ $concept }}</div>
                        <div class="concept-sub">Servicio digital de plataforma {{ $platformName }}</div>
                    </td>
                    <td>{{ $period }}</td>
                    <td class="right" style="font-weight: bold;">{{ $formattedAmount }}</td>
                </tr>
            </tbody>
        </table>

        <table class="total-wrap">
            <tr>
                <td style="vertical-align: bottom;">
                    <span class="status-pill">Pago recibido</span>
                </td>
                <td style="width: 240px;">
                    <div class="total-box">
                        <p class="total-label">Total abonado</p>
                        <p class="total-value">{{ $formattedAmount }}</p>
                    </div>
                </td>
            </tr>
        </table>

        @if ($notes !== '')
            <div class="notes-box">
                <strong>Observaciones:</strong> {{ $notes }}
            </div>
        @endif

        <div class="disclaimer">
            <strong>Documento interno con fines únicamente informativos y de formalidad.</strong><br />
            Esta constancia no sustituye a un comprobante de pago tributario oficial (boleta o factura electrónica).<br />
            Emitido por {{ $platformName }}.
        </div>
    </body>
</html>
