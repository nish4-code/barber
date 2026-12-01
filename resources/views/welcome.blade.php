<!DOCTYPE html>
<html lang="es">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="theme-color" content="#17110f" />
        <meta name="csrf-token" content="{{ csrf_token() }}" />
        <meta name="description" content="{{ $landing['metaDescription'] }}" />
        <title>{{ $landing['metaTitle'] }}</title>
        <link rel="icon" href="/barberflow-mark.svg" type="image/svg+xml" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
        <link
            href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;600;700&family=Outfit:wght@400;500;600;700&display=swap"
            rel="stylesheet"
        />
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.jsx'])
    </head>
    <body class="bg-ink text-cream font-sans antialiased selection:bg-copper/30 selection:text-cream">
        <div id="app"></div>
        <script type="application/json" id="landing-data">@json($landing, JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS)</script>
    </body>
</html>
