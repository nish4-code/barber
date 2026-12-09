import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BarberLandingPage } from './pages/BarberLandingPage';
import { SalonLandingPage } from './pages/SalonLandingPage';
import { MinimalLandingPage } from './pages/MinimalLandingPage';
import { BoldLandingPage } from './pages/BoldLandingPage';
import { EditorialLandingPage } from './pages/EditorialLandingPage';
import { BentoLandingPage } from './pages/BentoLandingPage';
import { VintageLandingPage } from './pages/VintageLandingPage';
import { SplitLandingPage } from './pages/SplitLandingPage';
import { ZenLandingPage } from './pages/ZenLandingPage';
import { BrutalistLandingPage } from './pages/BrutalistLandingPage';
import { GlassLandingPage } from './pages/GlassLandingPage';
import { RetroLandingPage } from './pages/RetroLandingPage';
import { GalleryLandingPage } from './pages/GalleryLandingPage';
import { HorizonLandingPage } from './pages/HorizonLandingPage';

const landingPages = {
    barber: BarberLandingPage,
    salon: SalonLandingPage,
    minimal: MinimalLandingPage,
    bold: BoldLandingPage,
    editorial: EditorialLandingPage,
    bento: BentoLandingPage,
    vintage: VintageLandingPage,
    split: SplitLandingPage,
    zen: ZenLandingPage,
    brutalist: BrutalistLandingPage,
    glass: GlassLandingPage,
    retro: RetroLandingPage,
    gallery: GalleryLandingPage,
    horizon: HorizonLandingPage,
};

const rootElement = document.getElementById('app');
const landingElement = document.getElementById('landing-data');

if (rootElement && landingElement) {
    const parsedConfig = JSON.parse(landingElement.textContent);
    const design = landingPages[parsedConfig.design] ? parsedConfig.design : 'barber';
    const config = { ...parsedConfig, design };
    const LandingPage = landingPages[design];

    createRoot(rootElement).render(
        <StrictMode>
            <LandingPage config={config} />
        </StrictMode>
    );
}
