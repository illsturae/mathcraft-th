import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// 1. Offline Thai & Latin fonts (bundled locally into dist/assets/ by Vite)
import '@fontsource/ibm-plex-sans-thai/400.css';
import '@fontsource/ibm-plex-sans-thai/500.css';
import '@fontsource/ibm-plex-sans-thai/600.css';
import '@fontsource/ibm-plex-sans-thai/700.css';
import '@fontsource/sarabun/400.css';
import '@fontsource/sarabun/600.css';
import '@fontsource/sarabun/700.css';

// 2. Offline KaTeX stylesheet & WOFF2 math fonts (imported BEFORE math.css overrides)
import 'katex/dist/katex.min.css';

// 3. Layered Academic Editorial Vanilla CSS Design System (strict cascade order)
import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/components.css';
import './styles/math.css';

import { App } from './app/App';

const rootEl = document.getElementById('root');
if (!rootEl) {
  throw new Error('Root mount element #root was not found in index.html');
}

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
