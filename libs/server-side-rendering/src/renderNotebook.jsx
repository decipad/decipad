/* eslint-disable import/no-extraneous-dependencies */
/* eslint-disable react/jsx-pascal-case */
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
import { cookieToSetCookieHeader } from './utils/cookieToSetCookieHeader';

export const renderNotebook = async ({ notebookId, cookies }) => {
  await setupDOMExtensions();

  console.log(' renderNotebook', { notebookId, cookies });
  const ssrExchange = createSsrExchange({ isClient: false });

  const { urlBase } = app();

  const client = createClient({
    url: `${urlBase}/graphql`,
    fetchOptions: {
      credentials: 'same-origin',
      headers: (cookies ?? []).map(cookieToSetCookieHeader),
    },
    suspense: true, // This activates urql's Suspense mode on the server-side
    exchanges: [dedupExchange, cacheExchange, ssrExchange, fetchExchange],
  });

  // eslint-disable-next-line import/no-relative-packages
  const App = await import('../../../apps/frontend/src/AppLoader');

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

  console.log('DATA:', data);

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
