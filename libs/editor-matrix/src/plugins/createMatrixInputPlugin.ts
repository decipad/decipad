import { createEventInterceptorPluginFactory } from '@decipad/editor-plugin-factories';
import type { MyPlatePlugin } from '@decipad/editor-types';
import {
  ELEMENT_MATRIX_INPUT,
  ELEMENT_MATRIX_INPUT_CAPTION,
} from '@decipad/editor-types';
import { MatrixInput } from '../components/MatrixInput/MatrixInput';
import { MatrixInputCaption } from '../components/MatrixInputCaption/MatrixInputCaption';

export const createMatrixInputPlugin = (): MyPlatePlugin => ({
  key: ELEMENT_MATRIX_INPUT,
  isElement: true,
  component: MatrixInput,
  plugins: [
    {
      key: ELEMENT_MATRIX_INPUT_CAPTION,
      isElement: true,
      component: MatrixInputCaption,
    },
    createEventInterceptorPluginFactory({
      name: 'INTERCEPT_MATRIX_INPUT',
      elementTypes: [ELEMENT_MATRIX_INPUT],
      interceptor: (_, _1, event) => {
        if (event.type === 'on-enter') {
          return false;
        }
        return true;
      },
    })(),
  ],
});
