import { DataSet, DataSetRow } from '@decipad/editor-components';
import {
  ELEMENT_DATA_SET,
  ELEMENT_DATA_SET_ROW,
  MyPlatePlugin,
} from '@decipad/editor-types';
import { createEventInterceptorPluginFactory } from '../../pluginFactories';

export const createDataSetPlugin = (): MyPlatePlugin => ({
  key: ELEMENT_DATA_SET,
  isElement: true,
  isVoid: false,
  component: DataSet,
  plugins: [
    {
      key: ELEMENT_DATA_SET_ROW,
      isElement: true,
      isVoid: false,
      component: DataSetRow,
    },
    createEventInterceptorPluginFactory({
      name: 'INTERCEPT_DATA_SET',
      elementTypes: [ELEMENT_DATA_SET, ELEMENT_DATA_SET_ROW],
      interceptor: () => {
        return true;
      },
    })(),
  ],
});
