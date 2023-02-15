/* eslint-disable no-underscore-dangle */
/* eslint-disable import/no-extraneous-dependencies */
import {
  createClient,
  dedupExchange,
  cacheExchange,
  fetchExchange,
  ssrExchange as createSsrExchange,
} from 'urql';
import { Script } from 'node:vm';
import { renderToPipeableStream } from 'react-dom/server';
import type { JSDOM } from 'jsdom';
import { ReactNode } from 'react';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { app } from '@decipad/config';
import { getDefined } from '@decipad/utils';
import { setupDOMExtensions } from './setupDOMExtensions';
import { cookieToSetCookieHeader } from './utils/cookieToSetCookieHeader';
import { App } from './App';
import { bufferStream } from './utils/bufferStream';
import { fetchReplacement } from './utils/fetchReplacement';

interface RenderDependencies {
  element: () => ReactNode;
  prepass: (element: ReactNode) => Promise<string>;
  indexHtml: string;
  extractData: () => unknown;
}

type WindowWithDependencies = Window & {
  __DECI_DEPENDENCIES__: RenderDependencies;
};

function runApp() {
  const location = window.location.href;
  console.error('location', location);

  const dependencies = (window as unknown as WindowWithDependencies)
    .__DECI_DEPENDENCIES__;
  console.error('dependencies', dependencies);
  const element = dependencies.element();
  dependencies.prepass(element).then((markup) => {
    window.close();
    const data = JSON.stringify(dependencies.extractData());

    console.log('DATA:', data);
    console.log('PREPASS FINISHED', markup);
    const bootstrappedMarkup = markup.replace(
      '%DECIPAD_BOOTSTRAP%',
      `window.__REQUIRE_HYDRATION__ = true;window.__URQL_DATA__ = JSON.parse(${JSON.stringify(
        data
      )});`
    );
    return dependencies.indexHtml.replace('%DECIPAD_ROOT%', bootstrappedMarkup);
  });
}

const setupGlobal = async (
  dom: JSDOM,
  { location, cookies }: { location: string; cookies: string[] }
) => {
  const { window } = dom;
  const ssrExchange = createSsrExchange({ isClient: false });
  const urlBase = `${window.location.protocol}${window.location.host}`;
  const client = createClient({
    url: `${urlBase}/graphql`,
    fetchOptions: {
      credentials: 'same-origin',
      headers: (cookies ?? []).map(cookieToSetCookieHeader),
    },
    suspense: true, // This activates urql's Suspense mode on the server-side
    exchanges: [dedupExchange, cacheExchange, ssrExchange, fetchExchange],
  });
  window.fetch = fetchReplacement(window as unknown as Window);
  Object.assign(window, {
    __DECI_DEPENDENCIES__: {
      element: () => (
        <App location={location} client={client} urlBase={urlBase} />
      ),
      prepass: (element: ReactNode) =>
        new Promise((onReady, onError) => {
          const { pipe } = renderToPipeableStream(element, {
            bootstrapScripts: ['/static/js/bundle.js'],
            bootstrapScriptContent: '%DECIPAD_BOOTSTRAP%',
            onAllReady: async () => {
              const [s, p] = bufferStream();
              p.then(onReady).catch(onError);
              pipe(s);
            },
            onError,
            onShellError: onError,
          });
        }),
      indexHtml: await readFile(
        join('src', 'http', 'get-n-000notebookid', 'index.html'),
        'utf-8'
      ),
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
}) => {
  const { urlBase } = app();
  const location = `${urlBase}/n/${notebookId}`;

  const [dom, context] = await setupDOMExtensions(location);

  await setupGlobal(dom, { location, cookies });

  const s = getDefined(
    runApp.toString().match(/function[^{]+\{([\s\S]*)\}$/)?.[1]
  );
  const script = new Script(s, { displayErrors: true });
  return script.runInContext(context);
};
