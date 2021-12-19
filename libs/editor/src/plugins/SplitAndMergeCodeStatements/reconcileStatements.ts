import { Editor, Node, Text, Transforms, Path } from 'slate';

function reconcileStatement(
  editor: Editor,
  expectedStatement: string,
  childText: string,
  path: Path
): void {
  if (expectedStatement.length < childText.length) {
    Transforms.splitNodes(editor, {
      at: [...path, expectedStatement.length],
    });
  } else {
    const last = path[path.length - 1];
    const nextPath = [...path.slice(0, path.length - 2), last + 1];
    if (Node.has(editor, nextPath)) {
      Transforms.mergeNodes(editor, { at: nextPath });
    }
  }
}

export function reconcileStatements(
  editor: Editor,
  statements: string[],
  children: ReturnType<typeof Node.children>,
  path: Path
): boolean {
  let index = -1;
  for (const child of children) {
    index += 1;
    if (Text.isText(child)) {
      const childText = child.text;
      const expectedText = statements[index];
      if (childText.length !== expectedText.length) {
        reconcileStatement(editor, expectedText, childText, path);
        return true;
      }
    }
  }
  return false;
}
