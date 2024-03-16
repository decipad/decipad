import { Program } from '@decipad/remote-computer';
import { ELEMENT_DATA_VIEW } from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { getNodeString } from '@udecode/plate-common';
import { InteractiveLanguageElement } from '../../types';
import { dataViewShadowValueAssign } from './dataViewShadowValueAssign';
import { dataViewToOutputAssign } from './dataViewToOutputAssign';

export const DataView: InteractiveLanguageElement = {
  type: ELEMENT_DATA_VIEW,
  getParsedBlockFromElement: (_editor, _computer, element) => {
    assertElementType(element, ELEMENT_DATA_VIEW);
    // const { varName: sourceVarName } = element;
    const [name] = element.children;
    const outputName = getNodeString(name.children[0]);

    const shadowValueAssign: Program = dataViewShadowValueAssign(element);
    const outputValueAssign: Program = dataViewToOutputAssign(outputName);

    return [...shadowValueAssign, ...outputValueAssign];
  },
};
