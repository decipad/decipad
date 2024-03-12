import { Program, statementToIdentifiedBlock } from '@decipad/remote-computer';
import { DataViewElement, ELEMENT_DATA_VIEW } from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { getNodeString } from '@udecode/plate-common';
import { InteractiveLanguageElement } from '../types';

const dataViewShadowValueAssign = (dataView: DataViewElement): Program => {
  const { varName: sourceVarName } = dataView;
  const [name, headerRow] = dataView.children;
  return statementToIdentifiedBlock(dataView.id, {
    type: 'table',
    args: [
      {
        type: 'tabledef',
        args: [shadowBlockId(dataView.id)],
      },
    ],
  });
};

const dataViewToOutputAssign = (outputName: string): Program => {};

export const DataView: InteractiveLanguageElement = {
  type: ELEMENT_DATA_VIEW,
  getParsedBlockFromElement: (_editor, _computer, element) => {
    assertElementType(element, ELEMENT_DATA_VIEW);
    const { varName: sourceVarName } = element;
    const [name, headerRow] = element.children;
    const outputName = getNodeString(name.children[0]);

    const shadowValueAssign: Program = dataViewShadowValueAssign(element);
    const outputValueAssign: Program = dataViewToOutputAssign(outputName);

    return [...shadowValueAssign, ...outputValueAssign];
  },
};
