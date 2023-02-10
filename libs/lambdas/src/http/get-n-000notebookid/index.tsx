import React from 'react';
import { renderToString } from 'react-dom/server';
import prepass from 'react-ssr-prepass';
import { JSDOM } from 'jsdom';
import { app } from '@decipad/config';

import {
  createClient,
  dedupExchange,
  cacheExchange,
  fetchExchange,
  ssrExchange as createSsrExchange,
  Provider as GraphqlProvider,
} from 'urql';

import handle from '../handle';

const excludeWindowKeys = new Set(['setTimeout']);

const { window } = new JSDOM('', {
  url: app().urlBase,
  contentType: 'text/html',
  includeNodeLocations: true,
  storageQuota: 10000000,
});

global.window = window;
for (const [key, value] of Object.entries(window)) {
  if (!excludeWindowKeys.has(key)) {
    console.log('applying', key);
    global[key as keyof typeof global] = value;
  }
}
global.Element = window.Element;
global.MutationObserver = window.MutationObserver;
global.ResizeObserver = window.ResizeObserver;

export const handler = handle(async (req) => {
  const App = await import('@decipad/frontend');
  const ssr = createSsrExchange({ isClient: false });

  const client = createClient({
    url: app().urlBase,
    suspense: true, // This activates urql's Suspense mode on the server-side
    exchanges: [dedupExchange, cacheExchange, ssr, fetchExchange],
  });

  console.log(!!React);

  const element = (
    <GraphqlProvider value={client}>
      <App />
    </GraphqlProvider>
  );

  await prepass(element);
  const markup = renderToString(element);
  const data = JSON.stringify(ssr.extractData());

  return {
    statusCode: 200,
    body: `
    <html>
      <body>
        <div id="root">${markup}</div>
        <script>
          window.__URQL_DATA__ = JSON.parse(${data});
        </script>
      </body>
    </html>
  `,
  };
});
