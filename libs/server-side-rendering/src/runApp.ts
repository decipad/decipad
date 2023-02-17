/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable import/no-extraneous-dependencies */
/* eslint-disable no-underscore-dangle */
import { ReactElement, ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToPipeableStream, renderToString } from 'react-dom/server';
import createEmotionServer from '@emotion/server/create-instance';

import { EmotionCache } from '@emotion/react';
import { bufferStream } from './utils/bufferStream';

interface RenderDependencies {
  emotionCache: EmotionCache;
  element: () => ReactElement;
  prepass: (element: ReactNode) => Promise<string>;
  createRoot: typeof createRoot;
  renderToPipeableStream: typeof renderToPipeableStream;
  indexHtml: string;
  extractData: () => unknown;
}

type WindowWithDependencies = Window & {
  __DECI_DEPENDENCIES__: RenderDependencies;
};

const RENDER_TIMEOUT_MS = 5_000;

export function runApp() {
  const dependencies = (window as unknown as WindowWithDependencies)
    .__DECI_DEPENDENCIES__;

  const { extractCriticalToChunks, constructStyleTagsFromChunks } =
    createEmotionServer(dependencies.emotionCache);

  const element = dependencies.element();

  const prepass = (element: ReactElement): Promise<string> =>
    new Promise((onReady, onFinalError) => {
      let timedOut = false;
      let rendered = false;
      const render = (force = false) => {
        if (rendered && !force) {
          return;
        }
        rendered = true;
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

  return prepass(element).then((markup) => {
    const data = JSON.stringify(dependencies.extractData());
    console.log('DATA:', data);
    const chunks = extractCriticalToChunks(markup);
    const styles = constructStyleTagsFromChunks(chunks);

    window.close();
    const { indexHtml } = dependencies;
    return indexHtml
      .replace('<styles data-decipad-bootstrap></styles>', styles)
      .replace('%DECIPAD_ROOT%', markup)
      .replace(
        '<script data-decipad-bootstrap></script>',
        `<script>window.__REQUIRE_HYDRATION__=true;window.__URQL_DATA__=JSON.parse(${JSON.stringify(
          data
        )});</script>`
      )
      .replace('<script defer="defer" src="/index.js"></script>', '');
  });
}
