import '../css/admin.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AdminApp } from '@/pages/admin/AdminApp';

const rootElement = document.getElementById('admin');

if (rootElement) {
    createRoot(rootElement).render(
        <StrictMode>
            <AdminApp />
        </StrictMode>
    );
}
