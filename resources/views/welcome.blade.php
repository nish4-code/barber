<!DOCTYPE html>
<html lang="es" data-design="{{ $landing['design'] ?? 'barber' }}" style="{{ $landing['themeStyle'] ?? '' }}">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta
            name="theme-color"
            content="{{ in_array($landing['design'] ?? 'barber', ['salon', 'minimal', 'editorial', 'bento', 'zen', 'retro', 'gallery'], true) ? '#f7f1f3' : '#17110f' }}"
        />
        <meta name="csrf-token" content="{{ csrf_token() }}" />
        <meta name="description" content="{{ $landing['metaDescription'] }}" />
        <title>{{ $landing['metaTitle'] }}</title>
        <link rel="icon" href="/barberflow-mark.svg" type="image/svg+xml" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
        @switch($landing['design'] ?? 'barber')
            @case('salon')
                <link
                    href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600&family=Jost:wght@300;400;500;600&display=swap"
                    rel="stylesheet"
                />
                @break
            @case('minimal')
                <link
                    href="https://fonts.googleapis.com/css2?family=Jost:wght@300;400;500;600&family=Outfit:wght@300;400;500;600;700&display=swap"
                    rel="stylesheet"
                />
                @break
            @case('editorial')
                <link
                    href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400;1,600&family=Source+Sans+3:wght@400;500;600&display=swap"
                    rel="stylesheet"
                />
                @break
            @case('bento')
                <link
                    href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap"
                    rel="stylesheet"
                />
                @break
            @case('vintage')
                <link
                    href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600;700&family=Lora:ital,wght@0,400;0,500;0,600;1,400&display=swap"
                    rel="stylesheet"
                />
                @break
            @case('split')
                <link
                    href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Syne:wght@500;600;700;800&display=swap"
                    rel="stylesheet"
                />
                @break
            @case('zen')
                <link
                    href="https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap"
                    rel="stylesheet"
                />
                @break
            @case('brutalist')
                <link
                    href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=DM+Sans:wght@400;500;700&family=Space+Mono:wght@400;700&display=swap"
                    rel="stylesheet"
                />
                @break
            @case('glass')
                <link
                    href="https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700&family=Inter:wght@400;500;600&display=swap"
                    rel="stylesheet"
                />
                @break
            @case('retro')
                <link
                    href="https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,600;0,800;0,900&family=DM+Sans:wght@400;500;700&display=swap"
                    rel="stylesheet"
                />
                @break
            @case('gallery')
                <link
                    href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600&family=Familjen+Grotesk:wght@500;600;700&display=swap"
                    rel="stylesheet"
                />
                @break
            @case('horizon')
                <link
                    href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Manrope:wght@400;500;600&display=swap"
                    rel="stylesheet"
                />
                @break
            @default
                <link
                    href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Outfit:wght@400;500;600;700;800;900&display=swap"
                    rel="stylesheet"
                />
        @endswitch
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.jsx'])
    </head>
    <body class="bg-ink text-cream font-sans antialiased selection:bg-copper/30 selection:text-cream">
        <div id="app"></div>
        <script type="application/json" id="landing-data">@json($landing, JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS)</script>
    </body>
</html>
