<!DOCTYPE html>
<html lang="es" class="dark">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="csrf-token" content="{{ csrf_token() }}" />
        <meta name="robots" content="noindex, nofollow" />
        <title>Panel de administración</title>
        <link rel="icon" href="/barberflow-mark.svg" type="image/svg+xml" />
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/admin.jsx'])
    </head>
    <body class="bg-background text-foreground font-sans antialiased">
        <div id="admin"></div>
    </body>
</html>
