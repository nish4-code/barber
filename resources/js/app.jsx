import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BarberLandingPage } from './pages/BarberLandingPage';
import { SalonLandingPage } from './pages/SalonLandingPage';

const rootElement = document.getElementById('app');
const landingElement = document.getElementById('landing-data');

if (rootElement && landingElement) {
    const parsedConfig = JSON.parse(landingElement.textContent);
    const design = parsedConfig.design === 'salon' ? 'salon' : 'barber';
    const config = { ...parsedConfig, design };
    const LandingPage = design === 'salon' ? SalonLandingPage : BarberLandingPage;

    createRoot(rootElement).render(
        <StrictMode>
            <LandingPage config={config} />
        </StrictMode>
    );
}
