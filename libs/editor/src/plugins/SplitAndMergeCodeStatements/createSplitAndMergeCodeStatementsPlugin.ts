/* eslint-disable no-param-reassign */
import { getPlatePluginWithOverrides, WithOverride } from '@udecode/plate';
import { Element, NodeEntry } from 'slate';
import { splitCodeIntoStatements } from './splitCodeIntoStatements';
import { reconcileStatements } from './reconcileStatements';
import { blockChildrenToCode } from './blockChildrenToCode';
import { Node } from '../../utils/elements';
import { ELEMENT_CODE_BLOCK } from '../../utils/elementTypes';

export const withSplitAndMergeCodeStatements = (): WithOverride => (editor) => {
  const { normalizeNode } = editor;

  editor.normalizeNode = (entry) => {
    const [node, path] = entry as NodeEntry<Node>;
    if (!Element.isElement(node)) {
      return;
    }

    // If the element is a code block, ensure its children are valid.
    if (node && node.type === ELEMENT_CODE_BLOCK) {
      const blockCode = blockChildrenToCode(node.children);
      const statements = splitCodeIntoStatements(blockCode);
      if (
        statements.length &&
        reconcileStatements(editor, statements, node.children, path)
      ) {
        return;
      }
    }

    // Fall back to the original `normalizeNode` to enforce other constraints.
    normalizeNode(entry);
  };

  return editor;
};

export const createSplitAndMergeCodeStatementsPlugin =
  getPlatePluginWithOverrides(withSplitAndMergeCodeStatements);
