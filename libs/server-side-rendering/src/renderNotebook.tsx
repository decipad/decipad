/* eslint-disable no-underscore-dangle */
/* eslint-disable import/no-extraneous-dependencies */
import {
  createClient,
  dedupExchange,
  cacheExchange,
  fetchExchange,
  ssrExchange as createSsrExchange,
} from 'urql';
import { renderToPipeableStream } from 'react-dom/server';
import { app } from '@decipad/config';
import createCache from '@emotion/cache';
import { Session } from 'next-auth';
import { App } from './App';
import { createDOM } from './createDOM';
import { renderApp, RenderDependencies } from './renderApp';
import { authCookieHeader } from './utils/authCookieHeader';
import documentTemplate from '../public/index.html';

const getDependencies = async ({
  urlBase,
  location,
  cookies,
  session,
}: {
  urlBase: string;
  location: string;
  cookies: string[];
  session: Session;
}): Promise<RenderDependencies> => {
  // graphql
  const ssrExchange = createSsrExchange({ isClient: false });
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
    urlBase,
    getElement: () => (
      <App
        location={location}
        client={client}
        urlBase={urlBase}
        emotionCache={emotionCache}
        session={session}
      />
    ),
    documentTemplate,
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

  await createDOM({ location, document: documentTemplate });

  const dependencies = await getDependencies({
    urlBase,
    location: path,
    cookies,
    session,
  });

  return renderApp(dependencies);
};
