import { ComputeRequest, Program } from '@decipad/language';
import { getCodeFromBlock } from './common';
import {
  ELEMENT_CODE_BLOCK,
  ELEMENT_CODE_LINE,
  InteractiveElement,
  Node,
} from '../../elements';
import {
  getAstBlockFromInteractiveElement,
  isInteractiveElement,
} from './interactiveElements';

export function slateDocumentToComputeRequest(
  slateDoc: Node[]
): ComputeRequest {
  const program: Program = [];

  for (const block of slateDoc) {
    if (!('type' in block) || !('id' in block) || block.id == null) {
      continue;
    }

    if (block.type === ELEMENT_CODE_BLOCK) {
      // Add each line of a code block as its own block.
      for (const innerBlock of block.children ?? []) {
        if (innerBlock.id != null && innerBlock.type === ELEMENT_CODE_LINE) {
          program.push({
            id: innerBlock.id,
            type: 'unparsed-block',
            source: getCodeFromBlock(innerBlock),
          });
        }
      }
    }

    if (isInteractiveElement(block)) {
      const parsedBlobk = getAstBlockFromInteractiveElement(
        block as InteractiveElement
      ); // TODO change function typings
      if (parsedBlobk != null) {
        program.push({
          id: block.id,
          type: 'parsed-block',
          block: parsedBlobk,
        });
      }
    }
  }
  console.log({ program });
  return { program };
}
