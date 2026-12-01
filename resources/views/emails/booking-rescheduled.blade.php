<!DOCTYPE html>
<html lang="es">
    <head>
        <meta charset="utf-8" />
        <title>Reserva reprogramada</title>
    </head>
    <body style="margin:0;padding:24px;background:#f7f4f0;font-family:Arial,Helvetica,sans-serif;color:#1f1916;">
        <div style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #e6dfd7;border-radius:10px;padding:28px;">
            <p style="margin:0 0 8px;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#d26a3d;font-weight:700;">
                {{ $shop?->brand_full ?? config('app.name') }}
            </p>
            <h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;">
                Tu reserva fue reprogramada
            </h1>
            <p style="margin:0 0 16px;font-size:14px;line-height:1.6;">
                Hola {{ $booking->customer_name }}, te avisamos que movimos tu cita de
                <strong>{{ $booking->service->name }}</strong>.
            </p>
            <div style="background:#faf7f4;border:1px solid #ece5dd;border-radius:8px;padding:16px;margin:0 0 20px;">
                <p style="margin:0 0 8px;font-size:13px;color:#6f645c;">
                    Horario anterior: {{ $previousStartsAt->format('d/m/Y H:i') }}
                </p>
                <p style="margin:0;font-size:15px;font-weight:700;color:#1f1916;">
                    Nuevo horario: {{ $booking->starts_at->format('d/m/Y H:i') }}
                </p>
            </div>
            @if ($shop?->phone)
                <p style="margin:0;font-size:13px;line-height:1.6;color:#6f645c;">
                    Si necesitas cambiarlo nuevamente, escríbenos o llámanos al {{ $shop->phone }}.
                </p>
            @endif
        </div>
    </body>
</html>
