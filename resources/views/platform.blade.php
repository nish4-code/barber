<!DOCTYPE html>
<html lang="es" class="dark">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="csrf-token" content="{{ csrf_token() }}" />
        <meta name="robots" content="noindex, nofollow" />
        <title>Plataforma · BarberFlow</title>
        <link rel="icon" href="/barberflow-mark.svg" type="image/svg+xml" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
        <link
            href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap"
            rel="stylesheet"
        />
        <script>
            (function () {
                try {
                    var storedTheme = window.localStorage.getItem('barber-platform-theme');
                    document.documentElement.classList.toggle('dark', storedTheme !== 'light');
                } catch (error) {
                    document.documentElement.classList.add('dark');
                }
            })();
        </script>
        @viteReactRefresh
        @vite(['resources/css/admin.css', 'resources/js/platform.jsx'])
    </head>
    <body class="bg-background text-foreground font-sans antialiased">
        <div id="platform"></div>
    </body>
</html>
