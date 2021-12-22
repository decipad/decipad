/* eslint-disable no-console */
import { Element, Editor, Node, Transforms, Path } from 'slate';
import { ELEMENT_CODE_LINE } from '@udecode/plate';
import {
  cloneSelection,
  getCodeLineText,
  incrementLastElementOfPath,
  setSelection,
} from './utils';

type TypedNode = Node & {
  type: string;
};

function reconcileByMergingWithNext(
  editor: Editor,
  line: Element,
  codeLinePath: Path
): void {
  const nextCodeLinePath = incrementLastElementOfPath(codeLinePath);
  if (Node.has(editor, nextCodeLinePath)) {
    const next = Node.get(editor, nextCodeLinePath);
    const nextCodeLine = getCodeLineText(next as Element);
    if (!nextCodeLine.startsWith('\n')) {
      const newSel = cloneSelection(editor.selection);
      const currentCodeLine = getCodeLineText(line);
      Transforms.insertText(editor, `${currentCodeLine}\n`, {
        at: codeLinePath,
      });

      setSelection(editor, newSel);
    }
    // merge the 2 code_line nodes: the one at next_path with the current one
    Transforms.mergeNodes(editor, { at: nextCodeLinePath });
  }
}

function reconcileBySplitting(
  editor: Editor,
  expectedStatement: string,
  childText: string,
  codeLinePath: Path
): void {
  // assumptions: code line at path has only one text element

  // insert one new code line after current one with the rest of the s
  const sel = cloneSelection(editor.selection);
  const newNode = {
    type: ELEMENT_CODE_LINE,
    children: [
      {
        text: childText.slice(expectedStatement.length),
      },
    ],
  };
  Transforms.insertNodes(editor, newNode, {
    at: incrementLastElementOfPath(codeLinePath),
  });
  Transforms.insertText(editor, expectedStatement, {
    at: [...codeLinePath, 0],
  });
  if (sel && Path.isParent(codeLinePath, sel.anchor.path)) {
    if (sel.anchor.offset > expectedStatement.length) {
      sel.anchor.offset = expectedStatement.length;
    }
    if (sel.focus.offset > expectedStatement.length) {
      sel.focus.offset = expectedStatement.length;
    }
  }
  setSelection(editor, sel);
}

function reconcileLine(
  editor: Editor,
  line: Element,
  expectedStatement: string,
  codeLinePath: Path
): boolean {
  if (!Node.isNode) {
    return false;
  }
  const text = getCodeLineText(line).trim();
  if (text === expectedStatement) {
    return false;
  }
  if (line.children.length !== 1) {
    console.warn(
      'child has more than one text node. Please report this to the dev team!'
    );
    return false;
  }
  if (text.length > expectedStatement.length) {
    reconcileBySplitting(editor, expectedStatement, text, codeLinePath);
  } else {
    reconcileByMergingWithNext(editor, line, codeLinePath);
  }
  return true;
}

export function reconcileStatements(
  editor: Editor,
  statements: string[],
  codeLines: Element[],
  path: Path
): boolean {
  let childIndex = -1;
  let statementIndex = -1;
  for (const line of codeLines) {
    childIndex += 1;
    if (!Node.isNode(line)) {
      continue;
    }
    if ((line as TypedNode).type !== ELEMENT_CODE_LINE) {
      continue;
    }
    const childText = getCodeLineText(line as Element).trim();
    if (!childText) {
      continue;
    }
    statementIndex += 1;
    const expectedText = statements[statementIndex] ?? '';
    if (reconcileLine(editor, line, expectedText, [...path, childIndex])) {
      return true;
    }
  }
  return false;
}
