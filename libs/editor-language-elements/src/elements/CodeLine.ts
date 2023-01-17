import {
  ELEMENT_CODE_LINE,
  ELEMENT_STRUCTURED_IN,
  MyEditor,
  MyElement,
} from '@decipad/editor-types';
import { Computer, Program } from '@decipad/computer';
import { assertElementType, getCodeLineSource } from '@decipad/editor-utils';
import { InteractiveLanguageElement } from '../types';
import { parseElementAsSourceCode } from '../utils/parseElementAsSourceCode';
import { weakMapMemoizeInteractiveElementOutput } from '../utils/weakMapMemoizeInteractiveElementOutput';
import { parseElementAsVariableAssignment } from '../utils/parseElementAsVariableAssignment';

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
  getParsedBlockFromElement: weakMapMemoizeInteractiveElementOutput(
    async (_editor, _computer, e): Promise<Program> => {
      assertElementType(e, ELEMENT_STRUCTURED_IN);
      return parseElementAsVariableAssignment(
        e.id,
        e.children[0].children[0].text,
        `${e.children[1].children[0].text} ${e.children[2].children[0].text}`
      );
    }
  ),
};
