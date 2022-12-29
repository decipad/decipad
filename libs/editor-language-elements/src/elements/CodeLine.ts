import { ELEMENT_CODE_LINE, ELEMENT_STRUCTURED_IN, MyEditor, MyElement } from '@decipad/editor-types';
import { Computer } from '@decipad/computer';
import { assertElementType, getCodeLineSource } from '@decipad/editor-utils';
import { InteractiveLanguageElement } from '../types';
import { parseElementAsSourceCode } from '../utils/parseElementAsSourceCode';
import { weakMapMemoizeInteractiveElementOutput } from '../utils/weakMapMemoizeInteractiveElementOutput';
import { getChildren, getNodeChildren } from '@udecode/plate';

export const getUnparsedBlockFromCodeLine = async (
  _editor: MyEditor,
  _computer: Computer,
  block: MyElement
) => {
  if (block.type === ELEMENT_CODE_LINE) {
    return parseElementAsSourceCode(block.id, getCodeLineSource(block));
  }
  return [];
};

export const CodeLine: InteractiveLanguageElement = {
  type: ELEMENT_CODE_LINE,
  getParsedBlockFromElement: weakMapMemoizeInteractiveElementOutput(
    getUnparsedBlockFromCodeLine
  ),
};

export const StructuredInput: InteractiveLanguageElement = {
  type: ELEMENT_STRUCTURED_IN,
  getParsedBlockFromElement: async (_editor, _computer, element) => {
    assertElementType(element, ELEMENT_STRUCTURED_IN);
    const text = element.children[0].children[0].text + " = " + element.children[1].children[0].text + " " + element.children[2].children[0].text;
    // const children = getChildren(element as any);
    const parsedThing = parseElementAsSourceCode(element.id, text);
    return parsedThing;
  }
}
