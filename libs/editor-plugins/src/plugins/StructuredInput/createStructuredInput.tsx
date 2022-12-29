import { StructuredInput } from '@decipad/editor-components';
import {
  createTPluginFactory,
  ELEMENT_STRUCTURED_IN,
} from '@decipad/editor-types';
import { createEventInterceptorPluginFactory } from '../../pluginFactories';

export const createStructuredInput = createTPluginFactory({
  key: ELEMENT_STRUCTURED_IN,
  isElement: true,
  isVoid: false,
  component: StructuredInput,
  plugins: [
    createEventInterceptorPluginFactory({
      name: 'INTERCEPT_STRUCTURED_INPUT',
      elementTypes: [ELEMENT_STRUCTURED_IN],
      interceptor: () => {
        return false;
      },
    })(),
  ],
});
