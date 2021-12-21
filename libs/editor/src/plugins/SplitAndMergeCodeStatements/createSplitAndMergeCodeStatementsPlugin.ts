/* eslint-disable no-console */
/* eslint-disable no-param-reassign */
// TODO fix node types
/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  ELEMENT_CODE_BLOCK,
  getPlatePluginWithOverrides,
  WithOverride,
} from '@udecode/plate';
import { Element, Node } from 'slate';
import { splitCodeIntoStatements } from './splitCodeIntoStatements';
import { reconcileStatements } from './reconcileStatements';
import { blockChildrenToCode } from './blockChildrenToCode';

type TypedNode = Node & {
  type: string;
};

export const WithSplitAndMergeCodeStatements = (): WithOverride => (editor) => {
  const { normalizeNode } = editor;

  editor.normalizeNode = (entry) => {
    const [node, path] = entry;

    // If the element is a code block, ensure its children are valid.
    if (
      Element.isElement(node) &&
      (node as TypedNode).type === ELEMENT_CODE_BLOCK
    ) {
      const children = Array.from(Node.children(editor, path)).map(
        ([child]) => child
      );
      const blockCode = blockChildrenToCode(children);
      console.log('blockCode:', blockCode);
      const statements = splitCodeIntoStatements(blockCode);
      console.log('statements:', statements);
      if (
        statements.length &&
        reconcileStatements(editor, statements, children as Element[], path)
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
  getPlatePluginWithOverrides(WithSplitAndMergeCodeStatements);
