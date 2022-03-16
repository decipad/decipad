import {
  Element,
  ELEMENT_CODE_BLOCK,
  Node,
  isText,
} from '@decipad/editor-types';
import { InteractiveLanguageElement } from '../types';
import { createCodeBlockPlugin } from './CodeBlockPlugin';

export function getCodeFromBlock(block: Node): string {
  if (isText(block)) {
    return block.text;
  }
  return (block.children || []).map(getCodeFromBlock).join('\n');
}

export const CodeBlock: InteractiveLanguageElement = {
  type: ELEMENT_CODE_BLOCK,
  pluginFactory: createCodeBlockPlugin,
  resultsInUnparsedBlock: true,
  getUnparsedBlockFromElement: (element: Element) => getCodeFromBlock(element),
};
