/* eslint-disable no-console */
/* eslint-disable no-param-reassign */
// TODO fix node types
/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  getPlatePluginWithOverrides,
  WithOverride,
  getChildren,
} from '@udecode/plate';
import { Element } from 'slate';
import { splitCodeIntoStatements } from './splitCodeIntoStatements';
import { reconcileStatements } from './reconcileStatements';
import { blockChildrenToCode } from './blockChildrenToCode';
import { CodeBlockElement, getElement } from '../../utils/elements';
import { ELEMENT_CODE_BLOCK } from '../../utils/elementTypes';

export const withSplitAndMergeCodeStatements = (): WithOverride => (editor) => {
  const { normalizeNode } = editor;

  editor.normalizeNode = (entry) => {
    const [node, path] = entry;
    if (!Element.isElement(node)) {
      return;
    }
    const element = getElement(node);

    // If the element is a code block, ensure its children are valid.
    if (element && element.type === ELEMENT_CODE_BLOCK) {
      const children = getChildren<CodeBlockElement>([
        element as CodeBlockElement,
        path,
      ]).map(([child]) => child);
      const blockCode = blockChildrenToCode(children);
      const statements = splitCodeIntoStatements(blockCode);
      if (
        statements.length &&
        reconcileStatements(editor, statements, children, path)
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
