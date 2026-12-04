<!DOCTYPE html>
<html lang="es" data-design="{{ $landing['design'] ?? 'barber' }}">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="theme-color" content="{{ ($landing['design'] ?? 'barber') === 'salon' ? '#f7f1f3' : '#17110f' }}" />
        <meta name="csrf-token" content="{{ csrf_token() }}" />
        <meta name="description" content="{{ $landing['metaDescription'] }}" />
        <title>{{ $landing['metaTitle'] }}</title>
        <link rel="icon" href="/barberflow-mark.svg" type="image/svg+xml" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
        @if (($landing['design'] ?? 'barber') === 'salon')
            <link
                href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600&family=Jost:wght@300;400;500;600&display=swap"
                rel="stylesheet"
            />
        @else
            <link
                href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Outfit:wght@400;500;600;700&display=swap"
                rel="stylesheet"
            />
        @endif
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.jsx'])
    </head>
    <body class="bg-ink text-cream font-sans antialiased selection:bg-copper/30 selection:text-cream">
        <div id="app"></div>
        <script type="application/json" id="landing-data">@json($landing, JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS)</script>
    </body>
</html>
