/* eslint-disable no-promise-executor-return */
/* eslint-disable no-underscore-dangle */
/* eslint-disable import/no-extraneous-dependencies */
/* eslint-disable react/jsx-pascal-case */
import { app } from '@decipad/config';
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
import { getDefined } from '@decipad/utils';
import { setupDOMExtensions } from './setupDOMExtensions';
import { cookieToSetCookieHeader } from './utils/cookieToSetCookieHeader';
import { App } from './App';
import { bufferStream } from './utils/bufferStream';

interface RenderDependencies {
  element: () => ReactNode;
  prepass: (element: ReactNode) => Promise<string>;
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
    const html = markup.replace(
      '%DECI_SCRIPT%',
      `
      window.__REQUIRE_HYDRATION__ = true;
      window.__URQL_DATA__ = JSON.parse(${JSON.stringify(data)});
      `.trim()
    );
    console.log('PREPASS FINISHED', html);
    return html;
  });
}

const fetchReplacement = (window: Window) => {
  const { fetch: originalFetch } = window;
  return (...args: Parameters<typeof fetch>) => {
    console.log('fetch', args);
    return originalFetch.apply(window, args);
  };
};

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
          const onAllReady = async () => {
            const [s, p] = bufferStream();
            p.then(onReady).catch(onError);
            pipe(s);
          };
          const { pipe } = renderToPipeableStream(element, {
            onAllReady,
            onError,
          });
        }),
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
  console.log(s);
  const script = new Script(s, { displayErrors: true });
  return script.runInContext(context);
};
