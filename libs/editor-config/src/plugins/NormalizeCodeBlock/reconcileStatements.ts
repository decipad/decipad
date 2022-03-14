import {
  CodeBlockElement,
  CodeLineElement,
  Editor,
  ELEMENT_CODE_LINE,
} from '@decipad/editor-types';
import { getDefined } from '@decipad/utils';
import { getNode, TEditor } from '@udecode/plate';
import { Path, Transforms } from 'slate';
import { getCodeBlockOffsets, reinstateCursorOffsets } from './offsets';
import { getCodeLineText, incrementLastElementOfPath } from './utils';

function reconcileCodeLineByMergingWithNext(
  editor: Editor,
  line: CodeLineElement,
  codeLinePath: Path
): boolean {
  const nextCodeLinePath = incrementLastElementOfPath(codeLinePath);
  const next = getNode<CodeLineElement>(
    editor as unknown as TEditor,
    nextCodeLinePath
  );
  if (next) {
    const currentCodeLine = getCodeLineText(line);
    // merge the 2 code_line nodes: the one at next_path with the current one
    Transforms.insertText(
      editor as unknown as TEditor,
      `${currentCodeLine}\n`,
      {
        at: [...codeLinePath],
      }
    );

    Transforms.mergeNodes(editor as unknown as TEditor, {
      at: nextCodeLinePath,
    });
    return true;
  }
  return false;
}

function reconcileByMergingWithNext(
  editor: Editor,
  codeLinePath: Path,
  expectedStatement: string
): boolean {
  const line = getDefined(
    getNode<CodeLineElement>(editor as unknown as TEditor, codeLinePath)
  );
  const lineText = getCodeLineText(line);
  if (lineText.length < expectedStatement.length) {
    return reconcileCodeLineByMergingWithNext(editor, line, codeLinePath);
  }
  return false;
}

function reconcileBySplitting(
  editor: Editor,
  _expectedStatement: string,
  childText: string,
  codeLinePath: Path
): boolean {
  const expectedStatement = _expectedStatement;
  // insert one new code line after current one with the rest of the statement
  let nextLineText = childText.slice(expectedStatement.length);
  if (nextLineText.startsWith('\n')) {
    nextLineText = nextLineText.substring(1);
  }
  const newNode: Omit<CodeLineElement, 'id'> = {
    type: ELEMENT_CODE_LINE,
    children: [
      {
        text: nextLineText,
      },
    ],
  };
  Transforms.insertNodes(editor as unknown as TEditor, newNode, {
    at: incrementLastElementOfPath(codeLinePath),
  });
  Transforms.insertText(editor as unknown as TEditor, expectedStatement, {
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
  if (text.length > expectedStatement.length) {
    return reconcileBySplitting(editor, expectedStatement, text, codeLinePath);
  }
  return reconcileByMergingWithNext(editor, codeLinePath, expectedStatement);
}

function needsReconciliation(
  line: CodeLineElement,
  expectedStatement: string
): boolean {
  const text = getCodeLineText(line);
  return text !== expectedStatement;
}

export function reconcileStatements(
  editor: Editor,
  statements: string[],
  codeBlockPath: Path
): boolean {
  let childIndex = -1;
  let statementIndex = -1;
  const codeBlock = getNode<CodeBlockElement>(
    editor as unknown as TEditor,
    codeBlockPath
  );
  if (!codeBlock) {
    return false;
  }
  const offsets = getCodeBlockOffsets(
    editor as unknown as TEditor,
    codeBlockPath
  );
  for (const line of codeBlock.children) {
    childIndex += 1;
    statementIndex += 1;
    const expectedText = statements[statementIndex] || '';
    if (needsReconciliation(line, expectedText)) {
      const changed = reconcileLine(editor, line, expectedText, [
        ...codeBlockPath,
        childIndex,
      ]);
      if (changed) {
        reinstateCursorOffsets(
          editor as unknown as TEditor,
          codeBlockPath,
          offsets
        );
        return true;
      }
    }
  }
  return false;
}
