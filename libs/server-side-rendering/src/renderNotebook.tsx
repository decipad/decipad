import React from 'react';
import { renderToString } from 'react-dom/server';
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

interface RenderNotebookProps {
  notebookId: string;
}

export const renderNotebook = async ({
  notebookId,
}: RenderNotebookProps): Promise<string> => {
  await setupDOMExtensions();

  console.log(' renderNotebook', notebookId);
  const App = await import('@decipad/frontend');
  const ssrExchange = createSsrExchange({ isClient: false });

  const client = createClient({
    url: app().urlBase,
    suspense: true, // This activates urql's Suspense mode on the server-side
    exchanges: [dedupExchange, cacheExchange, ssrExchange, fetchExchange],
  });

  console.log(!!React);

  const element = (
    <GraphqlProvider value={client}>
      <App />
    </GraphqlProvider>
  );

  await prepass(element);
  const markup = renderToString(element);
  const data = JSON.stringify(ssrExchange.extractData());

  return `
    <html>
      <body>
        <div id="root">${markup}</div>
        <script>
          window.__URQL_DATA__ = JSON.parse(${data});
        </script>
      </body>
    </html>
  `;
};
