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
import prepass from 'react-ssr-prepass';
import { Script } from 'node:vm';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { renderToString } from 'react-dom/server';
import { setupDOMExtensions } from './setupDOMExtensions';
import { cookieToSetCookieHeader } from './utils/cookieToSetCookieHeader';
import { App } from './App';

function runApp() {
  const location = window.location.href;
  console.error('location', location);

  const dependencies = window.__DECI_DEPENDENCIES__;
  console.error('dependencies', dependencies);
  const element = dependencies.element();
  dependencies.prepass(element).then(() => {
    console.log('PREPASS FINISHED');
    const markup = dependencies.renderToString(element);
    window.close();
    const data = JSON.stringify(dependencies.extractData());

    console.log('DATA:', data);
    const index = dependencies.indexHtml;
    return index
      .replace(
        '%DECI_SCRIPT%',
        `
          window.__REQUIRE_HYDRATION__ = true;
          window.__URQL_DATA__ = JSON.parse(${JSON.stringify(data)});
        `.trim()
      )
      .replace('%DECI_MARKUP%', markup)
      .replace('<script defer="defer" src="/index.js"></script>', '');
  });
}

const setupGlobal = async (dom, { location, cookies }) => {
  const { window } = dom;
  const ssrExchange = createSsrExchange({ isClient: false });
  const client = createClient({
    url: `${window.location.protocol}${window.location.host}/graphql`,
    fetchOptions: {
      credentials: 'same-origin',
      headers: (cookies ?? []).map(cookieToSetCookieHeader),
    },
    suspense: true, // This activates urql's Suspense mode on the server-side
    exchanges: [dedupExchange, cacheExchange, ssrExchange, fetchExchange],
  });
  Object.assign(window, {
    __DECI_DEPENDENCIES__: {
      element: () => <App location={location} client={client} />,
      prepass: (element) => prepass(element),
      renderToString: (element) => renderToString(element),
      extractData: () => ssrExchange.extractData(),
      indexHtml: await readFile(
        join('src', 'http', 'get-n-000notebookid', 'index.html'),
        'utf-8'
      ),
    },
  });
};

export const renderNotebook = async ({ notebookId, cookies }) => {
  const { urlBase } = app();
  const location = `${urlBase}/n/${notebookId}`;

  const [dom, context] = await setupDOMExtensions(location);

  await setupGlobal(dom, { location, cookies });

  const s = runApp.toString().match(/function[^{]+\{([\s\S]*)\}$/)[1];
  console.log(s);
  const script = new Script(s, { displayErrors: true });
  return script.runInContext(context);
};
