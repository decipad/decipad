/* eslint-disable no-console */
import { Descendant, Editor, Node, Text, Transforms, Path } from 'slate';
import { ELEMENT_CODE_LINE } from '@udecode/plate';

function reconcileStatement(
  editor: Editor,
  expectedStatement: string,
  childText: string,
  path: Path
): void {
  if (expectedStatement.length < childText.length) {
    // Transforms.splitNodes(editor, {
    //   at: [...path],
    //   offset: expectedStatement.length - 1,
    // });
  } else if (expectedStatement.length > childText.length) {
    console.log('reconcileStatement', expectedStatement, childText);
    const last = path[path.length - 1];
    const nextPath = [...path.slice(0, path.length - 2), last + 1];
    console.log('A', nextPath);
    if (Node.has(editor, nextPath)) {
      Editor.withoutNormalizing(editor, () => {
        console.log('B');

        // merge the 2 code_line nodes
        Transforms.mergeNodes(editor, { at: nextPath });

        console.log('BEFORE INSERTYING SOFT BREAK %j', editor.children);
        const parentCodeLineLocation = [...path.slice(0, path.length - 1)];
        console.log('parentCodeLineLocation:', parentCodeLineLocation);
        const textChildren = Array.from(
          Editor.nodes(editor, { at: parentCodeLineLocation, mode: 'lowest' })
        );
        console.log('textChildren:', textChildren);
        const textNodeCount = textChildren.length;
        console.log('textNodeCount', textNodeCount);
        const softBreakPath = [...parentCodeLineLocation, textNodeCount - 1];
        Transforms.insertNodes(
          editor,
          {
            type: ELEMENT_CODE_LINE,
            children: [
              {
                text: '\n',
              },
            ],
          } as Descendant,
          { at: softBreakPath }
        );
        console.log('DONE %j', editor.children);
      });
    }
  }
}

function reconcileChild(
  editor: Editor,
  child: Descendant,
  expectedStatement: string,
  path: Path
): boolean {
  if (Text.isText(child)) {
    const childText = child.text;
    if (childText.length && childText.length !== expectedStatement.length) {
      reconcileStatement(editor, expectedStatement, childText, path);
      return true;
    }
  } else if (Node.isNode(child)) {
    let index = -1;
    for (const grandChild of child.children) {
      index += 1;
      if (
        reconcileChild(editor, grandChild, expectedStatement, [...path, index])
      ) {
        return true;
      }
    }
  }
  return false;
}

export function reconcileStatements(
  editor: Editor,
  statements: string[],
  children: Descendant[],
  path: Path
): boolean {
  let index = -1;
  for (const child of children) {
    index += 1;
    const expectedText = statements[index] ?? '';
    if (
      reconcileChild(editor, child as unknown as Descendant, expectedText, [
        ...path,
        index,
      ])
    ) {
      return true;
    }
  }
  return false;
}
