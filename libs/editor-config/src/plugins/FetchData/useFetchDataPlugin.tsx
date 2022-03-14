import { ELEMENT_FETCH } from '@decipad/editor-types';
import { ImportDataElement } from '@decipad/ui';
import { PlatePlugin } from '@udecode/plate';

export const useFetchDataPlugin = (): PlatePlugin => {
  return {
    key: 'FETCH_DATA_PLUGIN',
    type: ELEMENT_FETCH,
    isElement: true,
    component: ImportDataElement,
    isVoid: true,
  };
};
