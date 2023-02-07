import { Computer, Token, tokenize } from '@decipad/computer';
import { MyEditor, SmartRefElement } from '@decipad/editor-types';
import {
  getNextNode,
  getNodeString,
  insertText,
  removeNodes,
  setSelection,
  withoutNormalizing,
} from '@udecode/plate';
import { Location, Path, Point } from 'slate';

const isWhiteSpace = (t: Token) => t?.type !== 'ws';

const handleSmartRefNode = (
  node: SmartRefElement,
  path: Path,
  editor: MyEditor,
  idsToNames: { [blockId: string]: string }
) => {
  const curName = idsToNames[node.blockId];
  if (!curName) {
    return false;
  }

  const nextEntry = getNextNode(editor, { at: path });
  if (nextEntry) {
    const [nextNode, nextPath] = nextEntry;
    const nextNodeStr = getNodeString(nextNode);
    const nextTokens = tokenize(nextNodeStr).filter(isWhiteSpace);

    // turn smart ref into text if it's in the LHS of a declaration
    if (nextTokens[0]?.type === 'equalSign') {
      withoutNormalizing(editor, () => {
        insertText(editor, curName, {
          at: { path: nextPath, offset: 0 },
        });
        removeNodes(editor, { at: path });
      });
      return true;
    }
  }
  return false;
};
export const smartRefToText = (
  editor: MyEditor,
  smartRefLocation: Location,
  text: string,
  textPoint: Point
) => {
  removeNodes(editor, { at: smartRefLocation });
  insertText(editor, text, {
    at: textPoint,
  });
  setSelection(editor, { anchor: textPoint, focus: textPoint });
};

export const normalizeSmartRefs = (
  node: SmartRefElement,
  path: Path,
  editor: MyEditor,
  computer: Computer
) => {
  const names = computer
    .getNamesDefined()
    .filter((n) => n.kind === 'variable')
    .map((n) => [n.blockId, n.name]);
  const idsToNames: { [blockId: string]: string } = Object.fromEntries(names);

  // smart ref
  return handleSmartRefNode(node, path, editor, idsToNames);
};
