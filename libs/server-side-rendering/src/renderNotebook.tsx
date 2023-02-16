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
import { cookieToSetCookieHeader } from './utils/cookieToSetCookieHeader';
import { App } from './App';
import { fetchReplacement } from './utils/fetchReplacement';
import { createDOM } from './createDOM';
import { runApp } from './runApp';

const setupGlobal = async (
  dom: JSDOM,
  {
    location,
    cookies,
    document,
  }: { location: string; cookies: string[]; document: string }
) => {
  const { window } = dom;
  const ssrExchange = createSsrExchange({ isClient: false });
  const urlBase = `${window.location.protocol}${window.location.host}`;
  const client = createClient({
    url: `${urlBase}/graphql`,
    fetchOptions: {
      credentials: 'include',
      headers: (cookies ?? []).map(cookieToSetCookieHeader),
    },
    suspense: true, // This activates urql's Suspense mode on the server-side
    exchanges: [dedupExchange, cacheExchange, ssrExchange, fetchExchange],
  });
  window.fetch = fetchReplacement(window as unknown as Window);
  Object.assign(window, {
    __DECI_IS_SSR__: true,
    __DECI_DEPENDENCIES__: {
      element: () => (
        <App location={location} client={client} urlBase={urlBase} />
      ),
      indexHtml: document,
      renderToPipeableStream,
      extractData: () => ssrExchange.extractData(),
    },
  });
};

export const renderNotebook = async ({
  notebookId,
  cookies,
}: {
  notebookId: string;
  cookies: string[];
}): Promise<string> => {
  const { urlBase } = app();
  const location = `${urlBase}/n/${notebookId}`;

  const document = await readFile(
    join('src', 'http', 'get-n-000notebookid', 'index.html'),
    'utf-8'
  );
  const [dom] = await createDOM({ location, document });

  await setupGlobal(dom, { location, cookies, document });
  global.window = dom.window as unknown as typeof global.window;
  global.document = dom.window.document;

  return runApp();

  // const s = getDefined(
  //   runApp.toString().match(/function[^{]+\{([\s\S]*)\}$/)?.[1]
  // );
  // console.log('source code', s);
  // const script = new Script(s, { displayErrors: true });
  // return script.runInContext(context);
};
