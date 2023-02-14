/* eslint-disable import/no-extraneous-dependencies */
/* eslint-disable react/jsx-pascal-case */
import { readFile } from 'node:fs/promises';
import { renderToString } from 'react-dom/server';
import prepass from 'react-ssr-prepass';
import { app } from '@decipad/config';
import {
  createClient,
  dedupExchange,
  cacheExchange,
  fetchExchange,
  ssrExchange as createSsrExchange,
} from 'urql';
import { join } from 'node:path';
import { setupDOMExtensions } from './setupDOMExtensions';
import { cookieToSetCookieHeader } from './utils/cookieToSetCookieHeader';
import { App } from './App';

console.log(process.env);

export const renderNotebook = async ({ notebookId, cookies }) => {
  await setupDOMExtensions();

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

  const element = (
    <App location={`${urlBase}/n/${notebookId}`} client={client} />
  );

  await prepass(element);
  const markup = renderToString(element);
  const data = JSON.stringify(ssrExchange.extractData());

  console.log('DATA:', data);
  const index = await readFile(
    join('src', 'http', 'get-n-000notebookid', 'index.html'),
    'utf-8'
  );
  return index
    .replace(
      '%DECI_SCRIPT%',
      `
    window.__REQUIRE_HYDRATION__ = true;
    window.__URQL_DATA__ = JSON.parse(${JSON.stringify(data)});
  `
    )
    .replace('%DECI_MARKUP%', markup)
    .replace('<script defer="defer" src="/index.js"></script>', '');
};
