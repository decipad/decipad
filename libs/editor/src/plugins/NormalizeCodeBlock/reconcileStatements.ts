/* eslint-disable no-console */
import { Editor, Transforms, Path } from 'slate';
import { getNode } from '@udecode/plate';
import { getCodeLineText, incrementLastElementOfPath } from './utils';
import { CodeBlockElement, CodeLineElement } from '../../utils/elements';
import { ELEMENT_CODE_LINE } from '../../utils/elementTypes';
import { cursorOffsets, reinstateCursor } from './cursorOffsets';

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
    let edited = false;

    if (nextCodeLine && !nextCodeLine.startsWith('\n')) {
      Transforms.insertText(editor, `${currentCodeLine}\n`, {
        at: codeLinePath,
      });
      edited = true;
    }
    // merge the 2 code_line nodes: the one at next_path with the current one
    if (nextCodeLine) {
      Transforms.mergeNodes(editor, { at: nextCodeLinePath });
      edited = true;
    }
    return edited;
  }
  return false;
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
  const text = getCodeLineText(line).trim();
  if (text === expectedStatement) {
    return false;
  }
  if (line.children.length !== 1) {
    console.warn(
      'Code Line has more than one text node. Please report this to the dev team!'
    );
    return false;
  }
  if (text.length > expectedStatement.length) {
    console.log('reconcileBySplitting');
    return reconcileBySplitting(editor, expectedStatement, text, codeLinePath);
  }
  console.log('reconcileByMergingWithNext');
  return reconcileByMergingWithNext(editor, line, codeLinePath);
}

function reconcileStatementsWithoutRepositioningSelection(
  editor: Editor,
  statements: string[],
  codeLines: CodeLineElement[],
  path: Path
): boolean {
  let childIndex = -1;
  let statementIndex = -1;
  for (const line of codeLines) {
    childIndex += 1;
    const childText = getCodeLineText(line).trim();
    if (!childText) {
      continue;
    }
    statementIndex += 1;
    const expectedText = statements[statementIndex];
    if (
      expectedText &&
      reconcileLine(editor, line, expectedText, [...path, childIndex])
    ) {
      return true;
    }
  }
  return false;
}

export function reconcileStatements(
  editor: Editor,
  statements: string[],
  codeBlock: CodeBlockElement,
  path: Path
): boolean {
  const offsets = cursorOffsets(editor, codeBlock, path);
  const modified = reconcileStatementsWithoutRepositioningSelection(
    editor,
    statements,
    codeBlock.children,
    path
  );
  if (modified && offsets) {
    reinstateCursor(editor, codeBlock, offsets);
  }
  return modified;
}
