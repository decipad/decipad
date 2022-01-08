/* eslint-disable no-console */
import { Editor, Transforms, Path } from 'slate';
import { getNode } from '@udecode/plate';
import { getDefined } from '@decipad/utils';
import { getCodeLineText, incrementLastElementOfPath } from './utils';
import { CodeBlockElement, CodeLineElement } from '../../utils/elements';
import { ELEMENT_CODE_LINE } from '../../utils/elementTypes';

function reconcileByMergingWithNext(
  editor: Editor,
  line: CodeLineElement,
  codeLinePath: Path
): boolean {
  const nextCodeLinePath = incrementLastElementOfPath(codeLinePath);
  const next = getNode<CodeLineElement>(editor, nextCodeLinePath);
  if (next) {
    const currentCodeLine = getCodeLineText(line);
    const nextCodeLine = getCodeLineText(next);
    // merge the 2 code_line nodes: the one at next_path with the current one
    if (currentCodeLine && nextCodeLine) {
      Transforms.insertText(editor, `${currentCodeLine}\n`, {
        at: [...codeLinePath],
      });
    }

    Transforms.mergeNodes(editor, { at: nextCodeLinePath });
    return true;
  }
  return false;
}

function reconcileByMergingWithNextUntilComplete(
  editor: Editor,
  codeLinePath: Path,
  expectedStatement: string
): boolean {
  let changed = false;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const line = getDefined(getNode<CodeLineElement>(editor, codeLinePath));
    const lineText = getCodeLineText(line);
    if (lineText.length < expectedStatement.length) {
      const thisChanged = reconcileByMergingWithNext(
        editor,
        line,
        codeLinePath
      );
      changed ||= thisChanged;
      if (!thisChanged) {
        break;
      }
    } else {
      break;
    }
  }
  return changed;
}

function reconcileBySplitting(
  editor: Editor,
  expectedStatement: string,
  childText: string,
  codeLinePath: Path
): boolean {
  // insert one new code line after current one with the rest of the statement
  const newNode: CodeLineElement = {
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
  return true;
}

function reconcileLine(
  editor: Editor,
  line: CodeLineElement,
  expectedStatement: string,
  codeLinePath: Path
): boolean {
  const text = getCodeLineText(line);
  if (text === expectedStatement) {
    return false;
  }
  if (text.length > expectedStatement.length) {
    return reconcileBySplitting(editor, expectedStatement, text, codeLinePath);
  }
  return reconcileByMergingWithNextUntilComplete(
    editor,
    codeLinePath,
    expectedStatement
  );
}

export function reconcileStatements(
  editor: Editor,
  statements: string[],
  codeBlock: CodeBlockElement,
  path: Path
): boolean {
  let childIndex = -1;
  let statementIndex = -1;
  for (const line of codeBlock.children) {
    childIndex += 1;
    const childText = getCodeLineText(line);
    if (!childText) {
      continue;
    }
    statementIndex += 1;
    const expectedText = statements[statementIndex];
    if (expectedText) {
      return reconcileLine(editor, line, expectedText, [...path, childIndex]);
    }
  }
  return false;
}
