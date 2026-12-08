import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { PlatformApp } from '@/pages/platform/PlatformApp';

const rootElement = document.getElementById('platform');

if (rootElement) {
    createRoot(rootElement).render(
        <StrictMode>
            <PlatformApp />
        </StrictMode>
    );
}
