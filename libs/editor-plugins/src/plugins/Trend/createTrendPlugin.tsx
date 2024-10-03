import type { TrendElement } from '@decipad/editor-types';
import { createMyPluginFactory, ELEMENT_TREND } from '@decipad/editor-types';
import { Trend } from '@decipad/editor-components';
import { nanoid } from 'nanoid';

export const createTrendPlugin = createMyPluginFactory({
  key: ELEMENT_TREND,
  isElement: true,
  isVoid: true,
  component: Trend,
  // TODO: Not sure if we need this? Copied from Display.
  // plugins: [
  //   createEventInterceptorPluginFactory({
  //     name: 'INTERCEPT_TREND',
  //     elementTypes: [ELEMENT_TREND],
  //     interceptor: () => {
  //       return true;
  //     },
  //   })(),
  // ],
  deserializeHtml: {
    rules: [
      {
        validNodeName: 'div',
      },
    ],
    getNode: (): TrendElement | undefined => {
      return {
        id: nanoid(),
        type: ELEMENT_TREND,
        children: [{ text: '' }],
      };
    },
  },
  serializeHtml: ({ children }) => {
    return <div data-type="trend">{children}</div>;
  },
});
