/* eslint-disable react/jsx-pascal-case */
import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import prepass from 'react-ssr-prepass';
import { app } from '@decipad/config';

import {
  createClient,
  dedupExchange,
  cacheExchange,
  fetchExchange,
  ssrExchange as createSsrExchange,
  Provider as GraphqlProvider,
} from 'urql';

import { setupDOMExtensions } from './setupDOMExtensions';

export const renderNotebook = async ({ notebookId }) => {
  await setupDOMExtensions();
  global.React = React;

  console.log(' renderNotebook', notebookId);
  const ssrExchange = createSsrExchange({ isClient: false });

  const { urlBase } = app();

  const client = createClient({
    url: `${urlBase}/graphql`,
    suspense: true, // This activates urql's Suspense mode on the server-side
    exchanges: [dedupExchange, cacheExchange, ssrExchange, fetchExchange],
  });

  console.log(global.Element);

  // eslint-disable-next-line import/no-relative-packages
  const App = await import('../../../apps/frontend/src/AppLoader');
  console.log('APP:', App);

  const element = (
    <StaticRouter location={`${urlBase}/n/${notebookId}`}>
      <GraphqlProvider value={client}>
        <App.default />
      </GraphqlProvider>
    </StaticRouter>
  );

  await prepass(element);
  const markup = renderToString(element);
  const data = JSON.stringify(ssrExchange.extractData());

  console.log('DATA:', typeof data);

  return `
    <html>
      <body>
        <div id="root">${markup}</div>
        <script>
          window.__URQL_DATA__ = JSON.parse(${JSON.stringify(data)});
        </script>
      </body>
    </html>
  `;
};
