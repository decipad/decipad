import { StrictMode, useEffect } from 'react';
// React 18
// import { createRoot } from 'react-dom/client';
import { render } from 'react-dom';
import * as Sentry from '@sentry/react';
import { BrowserTracing } from '@sentry/tracing';
import {
  createRoutesFromChildren,
  matchRoutes,
  useLocation,
  useNavigationType,
} from 'react-router-dom';
import { App } from './App';
import { Frame, Providers } from './meta';
import reportWebVitals from './reportWebVitals';
import suppressWarnings from './suppressWarnings';

const sentryDsn = process.env.REACT_APP_SENTRY_DSN;
Sentry.init({
  dsn: sentryDsn,
  integrations: [
    new BrowserTracing({
      routingInstrumentation: Sentry.reactRouterV6Instrumentation(
        useEffect,
        useLocation,
        useNavigationType,
        createRoutesFromChildren,
        matchRoutes
      ),
    }),
  ],
  tracesSampleRate: 0.01,
});

suppressWarnings();

const container = document.getElementById('root');

if (container) {
  // React 18
  // const root = createRoot(container);
  // root.render(
  render(
    <StrictMode>
      <Providers>
        <Frame Heading="h1" title="Decipad — Make sense of numbers">
          <App />
        </Frame>
      </Providers>
    </StrictMode>,
    container
  );
} else {
  document.body.innerHTML = 'Fatal error: Cannot find root container element.';
}

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
