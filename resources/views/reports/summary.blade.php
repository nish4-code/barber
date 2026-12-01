<!DOCTYPE html>
<html lang="es">
    <head>
        <meta charset="utf-8" />
        <title>Reporte de negocio</title>
        <style>
            @page {
                size: A4 portrait;
                margin: 14mm 14mm 16mm 14mm;
            }
            * {
                box-sizing: border-box;
            }
            body {
                margin: 0;
                padding: 0;
                font-family: 'DejaVu Sans', sans-serif;
                color: #1f1916;
                font-size: 10px;
                line-height: 1.45;
            }
            .banner {
                background-color: #1f1713;
                color: #fbf3e8;
                padding: 18px 20px;
                border-radius: 8px;
                margin-bottom: 16px;
            }
            .banner-table {
                width: 100%;
                border-collapse: collapse;
            }
            .brand {
                font-size: 9px;
                letter-spacing: 1.5px;
                text-transform: uppercase;
                color: #ff7a2e;
                font-weight: bold;
            }
            .title {
                font-size: 19px;
                font-weight: bold;
                margin: 4px 0 3px 0;
                color: #fbf3e8;
            }
            .subtitle {
                font-size: 10px;
                color: #d8c6b4;
                margin: 0;
            }
            .meta {
                text-align: right;
                font-size: 9px;
                color: #d8c6b4;
                vertical-align: top;
                line-height: 1.55;
            }
            .kpi-table {
                width: 100%;
                border-collapse: separate;
                border-spacing: 8px 0;
                margin: 0 -8px 16px -8px;
            }
            .kpi-cell {
                width: 25%;
                background-color: #faf7f3;
                border: 1px solid #e6ddd4;
                border-radius: 6px;
                padding: 10px 12px;
                vertical-align: top;
            }
            .kpi-label {
                font-size: 8.5px;
                color: #6e6259;
                text-transform: uppercase;
                letter-spacing: 0.4px;
            }
            .kpi-value {
                font-size: 16px;
                font-weight: bold;
                color: #1f1916;
                margin: 5px 0 3px 0;
            }
            .kpi-sub {
                font-size: 8.5px;
                color: #6e6259;
            }
            .kpi-up {
                color: #1f7a44;
                font-weight: bold;
            }
            .kpi-down {
                color: #b42318;
                font-weight: bold;
            }
            .insights {
                background-color: #fdf5ef;
                border: 1px solid #f2d2be;
                border-left: 4px solid #d26a3d;
                border-radius: 6px;
                padding: 12px 15px;
                margin-bottom: 16px;
            }
            .insights-title {
                font-size: 11px;
                font-weight: bold;
                color: #9c431f;
                margin: 0 0 6px 0;
            }
            .insights ul {
                margin: 0;
                padding-left: 15px;
            }
            .insights li {
                margin-bottom: 4px;
                font-size: 9.5px;
                color: #2e241f;
            }
            .two-col {
                width: 100%;
                border-collapse: separate;
                border-spacing: 10px 0;
                margin: 0 -10px 16px -10px;
            }
            .two-col-cell {
                width: 50%;
                vertical-align: top;
            }
            .section-title {
                font-size: 11.5px;
                font-weight: bold;
                color: #1f1916;
                margin: 0 0 8px 0;
                padding-bottom: 4px;
                border-bottom: 1.5px solid #ece4dc;
            }
            .data-table {
                width: 100%;
                border-collapse: collapse;
                font-size: 9px;
            }
            .data-table th {
                background-color: #f6f1eb;
                color: #5c5149;
                text-align: left;
                padding: 7px 8px;
                border-bottom: 1px solid #dfd5cb;
                font-weight: bold;
            }
            .data-table td {
                padding: 7px 8px;
                border-bottom: 1px solid #f0e9e2;
                vertical-align: middle;
            }
            .num {
                text-align: right;
            }
            .bar-track {
                width: 100%;
                height: 5px;
                background-color: #efe7df;
                border-radius: 3px;
                margin-top: 4px;
            }
            .bar-fill {
                height: 5px;
                background-color: #d26a3d;
                border-radius: 3px;
            }
            .badge {
                display: inline-block;
                padding: 2px 7px;
                border-radius: 10px;
                font-size: 8px;
                font-weight: bold;
                background-color: #efeae4;
                color: #4a4038;
            }
            .badge-pending {
                background-color: #fef3c7;
                color: #92400e;
            }
            .badge-confirmed {
                background-color: #fde8dc;
                color: #9c431f;
            }
            .badge-completed {
                background-color: #dcfce7;
                color: #166534;
            }
            .badge-cancelled {
                background-color: #fee2e2;
                color: #991b1b;
            }
            .muted {
                color: #776b62;
                font-size: 8.5px;
            }
            .footer {
                margin-top: 16px;
                padding-top: 8px;
                border-top: 1px solid #e6ddd4;
                font-size: 8.5px;
                color: #7c7067;
            }
            .footer-table {
                width: 100%;
                border-collapse: collapse;
            }
        </style>
    </head>
    <body>
        @php
            $statusLabels = [
                'pending' => 'Pendiente',
                'confirmed' => 'Confirmada',
                'completed' => 'Completada',
                'cancelled' => 'Cancelada',
            ];
            $weekdayNames = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
            $maxService = max(1, collect($report['top_services'])->max('bookings') ?? 1);
            $maxWeekday = max(1, collect($report['by_weekday'])->max('bookings') ?? 1);
            $highlights = $report['highlights'];
            $revDelta = $report['kpis']['revenue']['change_percent'];
            $bookDelta = $report['kpis']['bookings']['change_percent'];
        @endphp

        <div class="banner">
            <table class="banner-table">
                <tr>
                    <td>
                        <div class="brand">{{ $shop?->brand_full ?? config('app.name') }}</div>
                        <div class="title">Reporte ejecutivo de negocio</div>
                        <p class="subtitle">
                            Periodo del {{ \Carbon\Carbon::parse($report['period']['from'])->format('d/m/Y') }}
                            al {{ \Carbon\Carbon::parse($report['period']['to'])->format('d/m/Y') }}
                            ({{ $report['period']['days'] }} días)
                        </p>
                    </td>
                    <td class="meta">
                        <div>Emitido: {{ $generatedAt->format('d/m/Y H:i') }}</div>
                        @if ($shop?->phone)
                            <div>Tel: {{ $shop->phone }}</div>
                        @endif
                        @if ($shop?->email)
                            <div>{{ $shop->email }}</div>
                        @endif
                    </td>
                </tr>
            </table>
        </div>

        <table class="kpi-table">
            <tr>
                <td class="kpi-cell">
                    <div class="kpi-label">Ingresos confirmados</div>
                    <div class="kpi-value">S/ {{ number_format($report['kpis']['revenue']['value'], 2) }}</div>
                    <div class="kpi-sub">
                        @if ($revDelta !== null)
                            <span class="{{ $revDelta >= 0 ? 'kpi-up' : 'kpi-down' }}">
                                {{ $revDelta >= 0 ? '+' : '' }}{{ $revDelta }}%
                            </span> vs periodo anterior
                        @else
                            Sin periodo anterior
                        @endif
                    </div>
                </td>
                <td class="kpi-cell">
                    <div class="kpi-label">Citas activas</div>
                    <div class="kpi-value">{{ $report['kpis']['bookings']['value'] }}</div>
                    <div class="kpi-sub">
                        @if ($bookDelta !== null)
                            <span class="{{ $bookDelta >= 0 ? 'kpi-up' : 'kpi-down' }}">
                                {{ $bookDelta >= 0 ? '+' : '' }}{{ $bookDelta }}%
                            </span> vs periodo anterior
                        @else
                            Sin periodo anterior
                        @endif
                    </div>
                </td>
                <td class="kpi-cell">
                    <div class="kpi-label">Promedio por cita</div>
                    <div class="kpi-value">S/ {{ number_format($report['kpis']['average_ticket']['value'], 2) }}</div>
                    <div class="kpi-sub">{{ $report['kpis']['customers']['value'] }} clientes atendidos</div>
                </td>
                <td class="kpi-cell">
                    <div class="kpi-label">Cancelaciones</div>
                    <div class="kpi-value">{{ $report['kpis']['cancellation_rate']['value'] }}%</div>
                    <div class="kpi-sub">Del total de reservas</div>
                </td>
            </tr>
        </table>

        <div class="insights">
            <div class="insights-title">Conclusiones clave del periodo</div>
            <ul>
                @if ($highlights['top_service_name'])
                    <li>
                        Tu servicio más solicitado fue <strong>{{ $highlights['top_service_name'] }}</strong> con
                        <strong>{{ $highlights['top_service_bookings'] }} citas</strong>
                        (S/ {{ number_format($highlights['top_service_revenue'], 2) }} en ingresos).
                    </li>
                @endif
                @if ($highlights['busiest_day'])
                    <li>
                        El día de mayor movimiento fue <strong>{{ $highlights['busiest_day'] }}</strong>
                        ({{ $highlights['busiest_day_bookings'] }} citas)@if ($highlights['busiest_hour']) y la hora pico fue las <strong>{{ $highlights['busiest_hour'] }}</strong>@endif.
                    </li>
                @endif
                <li>
                    Se atendieron <strong>{{ $report['kpis']['customers']['value'] }} clientes únicos</strong>
                    con un gasto promedio de <strong>S/ {{ number_format($report['kpis']['average_ticket']['value'], 2) }}</strong> por visita.
                </li>
            </ul>
        </div>

        <table class="two-col">
            <tr>
                <td class="two-col-cell">
                    <div class="section-title">Rendimiento por servicio</div>
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Servicio</th>
                                <th class="num">Citas</th>
                                <th class="num">Ingresos</th>
                            </tr>
                        </thead>
                        <tbody>
                            @forelse ($report['top_services'] as $service)
                                <tr>
                                    <td>
                                        <strong>{{ $service['name'] }}</strong>
                                        <div class="bar-track">
                                            <div class="bar-fill" style="width: {{ round(($service['bookings'] / $maxService) * 100) }}%;"></div>
                                        </div>
                                    </td>
                                    <td class="num">{{ $service['bookings'] }}</td>
                                    <td class="num"><strong>S/ {{ number_format($service['revenue'], 2) }}</strong></td>
                                </tr>
                            @empty
                                <tr>
                                    <td colspan="3" class="muted">Sin servicios registrados en este periodo.</td>
                                </tr>
                            @endforelse
                        </tbody>
                    </table>
                </td>
                <td class="two-col-cell">
                    <div class="section-title">Movimiento por día de la semana</div>
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Día</th>
                                <th style="width: 55%;">Actividad</th>
                                <th class="num">Citas</th>
                            </tr>
                        </thead>
                        <tbody>
                            @foreach ($report['by_weekday'] as $day)
                                <tr>
                                    <td><strong>{{ $weekdayNames[$day['day_of_week']] }}</strong></td>
                                    <td>
                                        <div class="bar-track">
                                            <div class="bar-fill" style="width: {{ round(($day['bookings'] / $maxWeekday) * 100) }}%;"></div>
                                        </div>
                                    </td>
                                    <td class="num">{{ $day['bookings'] }}</td>
                                </tr>
                            @endforeach
                        </tbody>
                    </table>
                </td>
            </tr>
        </table>

        <div style="margin-bottom: 16px;">
            <div class="section-title">Clientes más frecuentes</div>
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Cliente</th>
                        <th>Teléfono</th>
                        <th class="num">Visitas</th>
                        <th class="num">Total gastado</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse ($report['top_customers'] as $customer)
                        <tr>
                            <td><strong>{{ $customer['name'] }}</strong></td>
                            <td class="muted">{{ $customer['phone'] }}</td>
                            <td class="num">{{ $customer['visits'] }}</td>
                            <td class="num"><strong>S/ {{ number_format($customer['spent'], 2) }}</strong></td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="4" class="muted">Sin clientes en este periodo.</td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>

        <div>
            <div class="section-title">Detalle de citas del periodo</div>
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Fecha y hora</th>
                        <th>Cliente</th>
                        <th>Servicio</th>
                        <th>Observaciones</th>
                        <th>Estado</th>
                        <th class="num">Monto</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse ($report['bookings_detail'] as $item)
                        <tr>
                            <td>{{ \Carbon\Carbon::parse($item['starts_at'])->format('d/m/Y H:i') }}</td>
                            <td><strong>{{ $item['customer_name'] }}</strong></td>
                            <td>{{ $item['service_name'] }}</td>
                            <td class="muted">{{ $item['notes'] ?: '—' }}</td>
                            <td>
                                <span class="badge badge-{{ $item['status'] }}">
                                    {{ $statusLabels[$item['status']] ?? $item['status'] }}
                                </span>
                            </td>
                            <td class="num">S/ {{ number_format($item['price'], 2) }}</td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="6" class="muted">No hubo citas en este periodo.</td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>

        <div class="footer">
            <table class="footer-table">
                <tr>
                    <td>{{ $shop?->brand_full ?? config('app.name') }}</td>
                    <td class="num">Reporte generado automáticamente por el servidor</td>
                </tr>
            </table>
        </div>
    </body>
</html>
