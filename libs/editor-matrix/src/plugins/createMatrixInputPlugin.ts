import { createEventInterceptorPluginFactory } from '@decipad/editor-plugin-factories';
import type { MyPlatePlugin } from '@decipad/editor-types';
import { ELEMENT_MATRIX_INPUT } from '@decipad/editor-types';
import { MatrixInput } from '../components/MatrixInput/MatrixInput';

export const createMatrixInputPlugin = (): MyPlatePlugin => ({
  key: ELEMENT_MATRIX_INPUT,
  isElement: true,
  component: MatrixInput,
  plugins: [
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
