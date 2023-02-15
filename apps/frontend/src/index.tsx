import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import reportWebVitals from './reportWebVitals';
import suppressWarnings from './suppressWarnings';
import { serviceWorker } from './serviceWorker';
import AppLoader from './AppLoader';
import { GraphqlProvider } from './meta/providers/GraphqlProvider';

suppressWarnings();

const container = document.getElementById('root');
if (container) {
  const app = (
    <StrictMode>
      <BrowserRouter>
        <GraphqlProvider>
          <AppLoader />
        </GraphqlProvider>
      </BrowserRouter>
    </StrictMode>
  );
  // eslint-disable-next-line no-underscore-dangle
  if ((window as { __REQUIRE_HYDRATION__?: boolean }).__REQUIRE_HYDRATION__) {
    hydrateRoot(container, app);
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

serviceWorker();

export default AppLoader;
