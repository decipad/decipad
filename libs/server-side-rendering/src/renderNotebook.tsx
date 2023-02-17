/* eslint-disable no-underscore-dangle */
/* eslint-disable import/no-extraneous-dependencies */
import {
  createClient,
  dedupExchange,
  cacheExchange,
  fetchExchange,
  ssrExchange as createSsrExchange,
} from 'urql';
import type { JSDOM } from 'jsdom';
import { renderToPipeableStream } from 'react-dom/server';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { app } from '@decipad/config';
import createCache from '@emotion/cache';
import { Session } from 'next-auth';
import { App } from './App';
import { createDOM } from './createDOM';
import { renderApp, RenderDependencies } from './renderApp';
import { authCookieHeader } from './utils/authCookieHeader';

const getDependencies = async (
  dom: JSDOM,
  {
    document,
    location,
    cookies,
    session,
  }: { document: string; location: string; cookies: string[]; session: Session }
): Promise<RenderDependencies> => {
  const { window } = dom;

  // graphql
  const ssrExchange = createSsrExchange({ isClient: false });
  const urlBase = `${window.location.protocol}${window.location.host}`;
  const authHeaders = authCookieHeader(cookies ?? []);
  const client = createClient({
    url: `${urlBase}/graphql`,
    fetchOptions: {
      credentials: 'include',
      headers: authHeaders,
    },
    suspense: true, // This activates urql's Suspense mode on the server-side
    exchanges: [dedupExchange, cacheExchange, ssrExchange, fetchExchange],
  });

  // css
  const emotionCache = createCache({ key: 'deci' });

  return {
    element: () => (
      <App
        location={location}
        client={client}
        urlBase={urlBase}
        emotionCache={emotionCache}
        session={session}
      />
    ),
    indexHtml: document,
    renderToPipeableStream,
    extractData: () => ssrExchange.extractData(),
    emotionCache,
  };
};

export const renderNotebook = async ({
  notebookId,
  cookies,
  session,
}: {
  notebookId: string;
  cookies: string[];
  session: Session;
}): Promise<string> => {
  const { urlBase } = app();
  const path = `/n/${notebookId}`;
  const location = `${urlBase}${path}`;

  const document = await readFile(
    join('src', 'http', 'get-n-000notebookid', 'index.html'),
    'utf-8'
  );

  const dom = await createDOM({ location, document });

  const dependencies = await getDependencies(dom, {
    document,
    location: path,
    cookies,
    session,
  });

  return renderApp(dependencies);
};
