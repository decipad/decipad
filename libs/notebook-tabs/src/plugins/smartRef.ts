import {
  createMyPluginFactory,
  ELEMENT_SMART_REF,
  NotebookValue,
} from '@decipad/editor-types';

export const createSmartRefPlugin = createMyPluginFactory<{}, NotebookValue>({
  key: ELEMENT_SMART_REF,
  type: ELEMENT_SMART_REF,
  isInline: true,
  isVoid: true,
  isElement: true,
});
