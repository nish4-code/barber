import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BarberLandingPage } from './pages/BarberLandingPage';

const rootElement = document.getElementById('app');

if (rootElement) {
    createRoot(rootElement).render(
        <StrictMode>
            <BarberLandingPage />
        </StrictMode>
    );
}
