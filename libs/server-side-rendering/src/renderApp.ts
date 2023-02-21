/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable import/no-extraneous-dependencies */
/* eslint-disable no-underscore-dangle */
import { ReactElement } from 'react';
import { renderToPipeableStream, renderToString } from 'react-dom/server';
import ReactDOM from 'react-dom';
import createEmotionServer from '@emotion/server/create-instance';

import { EmotionCache } from '@emotion/react';
import { bufferStream } from './utils/bufferStream';

export interface RenderDependencies {
  jsEntryPoint: string;
  swEntryPoint: string;
  emotionCache: EmotionCache;
  getElement: () => ReactElement;
  renderToPipeableStream: typeof renderToPipeableStream;
  documentTemplate: string;
  extractData: () => unknown;
  urlBase: string;
}

ReactDOM.createPortal = (() => {
  // eslint-disable-next-line no-console
  console.error(
    'someone created a portal, which is not supported in React SSR'
  );
}) as unknown as typeof ReactDOM.createPortal;

const RENDER_TIMEOUT_MS = 5_000;

type WindowWithSSR = typeof window & { __DECI_IS_SSR__?: boolean };

export const renderApp = (dependencies: RenderDependencies) => {
  (global.window as WindowWithSSR).__DECI_IS_SSR__ = true;

  const { extractCriticalToChunks, constructStyleTagsFromChunks } =
    createEmotionServer(dependencies.emotionCache);

  const prepass = (element: ReactElement): Promise<string> =>
    new Promise((onReady, onFinalError) => {
      let timedOut = false;
      let rendered = false;
      const render = (force = false) => {
        if (rendered && !force) {
          return;
        }
        rendered = true;
        // eslint-disable-next-line no-use-before-define
        pipe(s);
      };
      const onError = (err: unknown) => {
        if (!timedOut) {
          onFinalError(err);
        }
      };
      const [s, p] = bufferStream();
      const { pipe, abort } = renderToPipeableStream(element, {
        onAllReady: render,
        onError,
      });

      const timeout = setTimeout(() => {
        timedOut = true;
        try {
          render();
          abort();
        } catch (err) {
          // eslint-disable-next-line no-console
          console.error('Error aborting', err);
          const result = renderToString(element);
          onReady(result);
        }
      }, RENDER_TIMEOUT_MS);

      p.then((res) => {
        clearTimeout(timeout);
        onReady(res);
      }).catch(onError);
    });

  return prepass(dependencies.getElement()).then((markup) => {
    const data = JSON.stringify(dependencies.extractData());
    const chunks = extractCriticalToChunks(markup);
    const styles = constructStyleTagsFromChunks(chunks);

    const { documentTemplate } = dependencies;
    return documentTemplate
      .replaceAll('%PUBLIC_URL%', dependencies.urlBase)
      .replace('<styles data-decipad-bootstrap></styles>', styles)
      .replace('%DECIPAD_ROOT%', markup)
      .replace(
        '<script data-decipad-bootstrap></script>',
        `<script>window.__REQUIRE_HYDRATION__=true;window.__URQL_DATA__=JSON.parse(${JSON.stringify(
          data
        )});</script>`
      )
      .replace(
        '<script src="/static/js/bundle.js" async=""></script>',
        `<script src="${dependencies.jsEntryPoint}" async=""></script>`
      )
      .replace(
        '<script src="/static/js/register-service-worker.js" async=""></script>',
        `<script src="${dependencies.swEntryPoint}" async=""></script>`
      )
      .replace('<script defer="defer" src="/index.js"></script>', '');
  });
};
