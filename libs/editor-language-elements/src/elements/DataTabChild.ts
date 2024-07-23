import { ELEMENT_DATA_TAB_CHILDREN } from '@decipad/editor-types';
import type { InteractiveLanguageElement } from '../types';
import { parseElementAsSourceCode } from '../utils/parseElementAsSourceCode';
import { getNodeString } from '@udecode/plate-common';

export const DataTabChildren: InteractiveLanguageElement = {
  type: ELEMENT_DATA_TAB_CHILDREN,
  getParsedBlockFromElement: (_editor, _computer, block) => {
    if (block.type !== ELEMENT_DATA_TAB_CHILDREN) {
      return [];
    }

    return parseElementAsSourceCode(block.id, getNodeString(block));
  },
};
