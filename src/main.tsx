/**
 * Entry point: mounts the app with the catalog.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@/app/App';
import { catalog } from '@/data/catalog';
import '@/styles/global.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App catalog={catalog} />
  </StrictMode>,
);
