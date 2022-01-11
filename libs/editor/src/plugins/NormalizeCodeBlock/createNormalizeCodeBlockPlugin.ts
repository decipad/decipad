/* eslint-disable no-param-reassign */
import { getPlatePluginWithOverrides, WithOverride } from '@udecode/plate';
import { Element, NodeEntry } from 'slate';
import { splitCodeIntoStatements } from './splitCodeIntoStatements';
import { reconcileStatements } from './reconcileStatements';
import { codeBlockToCode } from './codeBlockToCode';
import { Node } from '../../utils/elements';
import { ELEMENT_CODE_BLOCK } from '../../utils/elementTypes';

const MAX_ITERATIONS = 10_000;

export const withNormalizeCodeBlock = (): WithOverride => (editor) => {
  const { normalizeNode } = editor;

  editor.normalizeNode = (entry) => {
    const [node, path] = entry as NodeEntry<Node>;
    if (!Element.isElement(node)) {
      return;
    }

    // If the element is a code block, ensure its children are valid.
    if (node && node.type === ELEMENT_CODE_BLOCK) {
      const blockCode = codeBlockToCode(node);
      const statements = splitCodeIntoStatements(blockCode);
      if (statements.length) {
        let changed = false;
        // eslint-disable-next-line no-constant-condition
        let i = 0;
        while (i < MAX_ITERATIONS) {
          i += 1;
          const thisChanged = reconcileStatements(editor, statements, path);
          changed ||= thisChanged;
          if (!thisChanged) {
            break;
          }
        }
        if (i === MAX_ITERATIONS) {
          throw new Error(`max iterations of ${MAX_ITERATIONS} reached`);
        }
        if (changed) {
          return;
        }
      }
    }

    return normalizeNode(entry);
  };

  return editor;
};

export const createNormalizeCodeBlockPlugin = getPlatePluginWithOverrides(
  withNormalizeCodeBlock
);
