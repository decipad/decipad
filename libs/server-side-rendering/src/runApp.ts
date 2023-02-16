/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable import/no-extraneous-dependencies */
/* eslint-disable no-underscore-dangle */
import { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToPipeableStream } from 'react-dom/server';
import createEmotionServer from '@emotion/server/create-instance';

import { EmotionCache } from '@emotion/react';
import { bufferStream } from './utils/bufferStream';

interface RenderDependencies {
  emotionCache: EmotionCache;
  element: () => ReactNode;
  prepass: (element: ReactNode) => Promise<string>;
  createRoot: typeof createRoot;
  renderToPipeableStream: typeof renderToPipeableStream;
  indexHtml: string;
  extractData: () => unknown;
}

type WindowWithDependencies = Window & {
  __DECI_DEPENDENCIES__: RenderDependencies;
};

export function runApp() {
  const dependencies = (window as unknown as WindowWithDependencies)
    .__DECI_DEPENDENCIES__;

  const { extractCriticalToChunks, constructStyleTagsFromChunks } =
    createEmotionServer(dependencies.emotionCache);

  const element = dependencies.element();

  const prepass = (element: ReactNode): Promise<string> =>
    new Promise((onReady, onError) => {
      const [s, p] = bufferStream();
      const { pipe } = renderToPipeableStream(element, {
        onAllReady: () => {
          pipe(s);
        },
        onError,
      });

      p.then(onReady).catch(onError);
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
