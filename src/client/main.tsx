/** Entry point: fonts, styles and the app. The bridge page and its schema library load on demand. */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/anek-latin/wdth.css';
import '@fontsource-variable/anek-devanagari';
import '@fontsource-variable/anek-bangla';
import './styles/tokens.css';
import './styles/base.css';
import './styles/landing.css';
import './styles/bridge.css';
import './styles/result.css';
import { App } from './App';

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
