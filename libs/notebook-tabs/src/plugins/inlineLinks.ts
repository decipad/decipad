import {
  createMyPluginFactory,
  ELEMENT_LINK,
  NotebookValue,
} from '@decipad/editor-types';

export const createInlineLinks = createMyPluginFactory<{}, NotebookValue>({
  key: ELEMENT_LINK,
  type: ELEMENT_LINK,
  isInline: true,
  isElement: true,
});
