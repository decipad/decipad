import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { CacheProvider } from '@emotion/react';
import { SessionProvider } from 'next-auth/react';
import createCache from '@emotion/cache';
import reportWebVitals from './reportWebVitals';
import suppressWarnings from './suppressWarnings';
import AppLoader from './AppLoader';
import { GraphqlProvider } from './meta/providers/GraphqlProvider';
import { requiresHydration } from './utils/requiresHydration';

suppressWarnings();

const cache = createCache({ key: 'deci' });

const container = document.getElementById('root');
if (container) {
  const app = (
    <StrictMode>
      <SessionProvider>
        <CacheProvider value={cache}>
          <BrowserRouter>
            <GraphqlProvider>
              <AppLoader />
            </GraphqlProvider>
          </BrowserRouter>
        </CacheProvider>
      </SessionProvider>
    </StrictMode>
  );
  if (requiresHydration()) {
    // hydrateRoot(container, app, {
    //   onRecoverableError: (err) => {
    //     console.error('Error caught while hydrating:', err);
    //   },
    // });
  } else {
    const root = createRoot(container);
    root.render(app);
  }
} else {
  document.body.innerHTML = 'Fatal error: Cannot find root container element.';
}

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();

export default AppLoader;
