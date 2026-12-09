<!DOCTYPE html>
<html lang="es">
    <head>
        <meta charset="utf-8" />
        <title>Ticket {{ $receiptNumber }}</title>
        <style>
            @page {
                margin: 6mm 5mm;
            }
            * {
                box-sizing: border-box;
            }
            body {
                margin: 0;
                padding: 0;
                font-family: 'DejaVu Sans', sans-serif;
                color: #111111;
                font-size: 9px;
                line-height: 1.4;
            }
            .center {
                text-align: center;
            }
            .logo {
                width: 38px;
                height: 38px;
                margin-bottom: 4px;
            }
            .brand {
                font-size: 13px;
                font-weight: bold;
                margin: 0;
                letter-spacing: 0.4px;
            }
            .sub {
                font-size: 8px;
                color: #52525b;
                margin: 1px 0 0 0;
            }
            .divider {
                border: 0;
                border-top: 1px dashed #71717a;
                margin: 9px 0;
            }
            .doc-title {
                font-size: 10px;
                font-weight: bold;
                text-transform: uppercase;
                letter-spacing: 0.6px;
                margin: 0;
            }
            .doc-num {
                font-size: 9px;
                font-weight: bold;
                margin: 2px 0 0 0;
            }
            .row-table {
                width: 100%;
                border-collapse: collapse;
            }
            .row-table td {
                padding: 2px 0;
                vertical-align: top;
            }
            .label {
                color: #52525b;
                width: 42%;
            }
            .value {
                text-align: right;
                font-weight: bold;
            }
            .concept {
                margin: 4px 0;
            }
            .total-box {
                background-color: #111111;
                color: #ffffff;
                padding: 8px;
                border-radius: 4px;
                margin: 8px 0;
            }
            .total-label {
                font-size: 7.5px;
                text-transform: uppercase;
                letter-spacing: 0.8px;
                color: #d4af37;
                margin: 0;
            }
            .total-amount {
                font-size: 15px;
                font-weight: bold;
                margin: 2px 0 0 0;
            }
            .paid-badge {
                font-size: 8px;
                font-weight: bold;
                text-transform: uppercase;
                letter-spacing: 0.8px;
                color: #166534;
                margin: 4px 0 0 0;
            }
            .notes {
                font-size: 8px;
                color: #3f3f46;
                margin-top: 6px;
            }
            .footer {
                font-size: 7.5px;
                color: #52525b;
                text-align: center;
                line-height: 1.45;
            }
        </style>
    </head>
    <body>
        <div class="center">
            @if ($logoDataUri)
                <img src="{{ $logoDataUri }}" alt="{{ $platformName }}" class="logo" />
            @endif
            <p class="brand">{{ $platformName }}</p>
            <p class="sub">{{ $platformSubtitle }}</p>
        </div>

        <hr class="divider" />

        <div class="center">
            <p class="doc-title">Constancia de pago</p>
            <p class="doc-num">{{ $receiptNumber }}</p>
            <p class="sub">{{ $issuedAt->format('d/m/Y H:i') }}</p>
        </div>

        <hr class="divider" />

        <table class="row-table">
            <tr>
                <td class="label">Negocio</td>
                <td class="value">{{ $tenant->name }}</td>
            </tr>
            <tr>
                <td class="label">Plan</td>
                <td class="value">{{ $tenant->plan ?: 'Estándar' }}</td>
            </tr>
            <tr>
                <td class="label">Periodo</td>
                <td class="value">{{ $period }}</td>
            </tr>
            <tr>
                <td class="label">Medio</td>
                <td class="value">{{ $paymentMethod }}</td>
            </tr>
        </table>

        <hr class="divider" />

        <div class="concept">
            <strong>Concepto:</strong><br />
            {{ $concept }}
        </div>

        <div class="total-box center">
            <p class="total-label">Total pagado</p>
            <p class="total-amount">{{ $formattedAmount }}</p>
        </div>

        <p class="paid-badge center">Estado: Pagado</p>

        @if ($notes !== '')
            <div class="notes">
                <strong>Nota:</strong> {{ $notes }}
            </div>
        @endif

        <hr class="divider" />

        <div class="footer">
            Documento interno informativo sin valor tributario.<br />
            Emitido solo como constancia de pago por {{ $platformName }}.
        </div>
    </body>
</html>
