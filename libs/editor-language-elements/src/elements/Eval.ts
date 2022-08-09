import { ELEMENT_EVAL, MyEditor, MyElement } from '@decipad/editor-types';
import { UnparsedBlock } from '@decipad/computer';
import { InteractiveLanguageElement } from '../types';

export const getUnparsedBlockFromEval = (
  _editor: MyEditor,
  block: MyElement
): UnparsedBlock | null => {
  if (block.type === ELEMENT_EVAL) {
    return {
      type: 'unparsed-block',
      id: block.id,
      source: `evalResult = ${block.result}`,
    };
  }
  return null;
};

export const Eval: InteractiveLanguageElement = {
  type: ELEMENT_EVAL,
  resultsInUnparsedBlock: true,
  getUnparsedBlockFromElement: getUnparsedBlockFromEval,
};
