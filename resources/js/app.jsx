import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BarberLandingPage } from './pages/BarberLandingPage';

const rootElement = document.getElementById('app');
const landingElement = document.getElementById('landing-data');

if (rootElement && landingElement) {
    const config = JSON.parse(landingElement.textContent);

    createRoot(rootElement).render(
        <StrictMode>
            <BarberLandingPage config={config} />
        </StrictMode>
    );
}
