import { Computer, getUsedIdentifiers, tokenize } from '@decipad/computer';
import {
  ELEMENT_SMART_REF,
  MyEditor,
  MyNode,
  SmartRefElement,
} from '@decipad/editor-types';
import {
  deleteText,
  getNextNode,
  getNodeString,
  insertNodes,
  insertText,
  isElement,
  removeNodes,
} from '@udecode/plate';
import { nanoid } from 'nanoid';
import { Path, Point } from 'slate';

const tokenTypesAllowed = ['identifier', 'number'];

export const normalizeSmartRefs = (
  node: MyNode,
  path: Path,
  editor: MyEditor,
  computer: Computer
) => {
  const names = computer
    .getNamesDefined()
    .filter((n) => n.kind === 'variable')
    .map((n) => [n.name, n.blockId]);
  const namesToIds = Object.fromEntries(names);
  const idsToNames = Object.fromEntries(names.map((n) => [n[1], n[0]]));

  if (!isElement(node)) {
    const tokens = getUsedIdentifiers(getNodeString(node));
    // if (tokens.length === 1) {
    //  return false;
    // }
    for (const token of tokens) {
      if (!token.isDeclaration) {
        const blockId = namesToIds[token.text];
        if (blockId) {
          const at = { path, offset: token.start };
          replaceTextWithSmartRef(editor, at, token.end - token.start, blockId);
          return true;
        }
      }
    }
    return false;
  }
  if (node.type === ELEMENT_SMART_REF) {
    const curName = idsToNames[node.blockId];
    const nextEntry = getNextNode(editor, { at: path });

    if (nextEntry) {
      const [nextNode, nextPath] = nextEntry;
      const nextStrPath = { path: nextPath, offset: 0 };
      const nextNodeStr = getNodeString(nextNode);
      const nextToken = tokenize(nextNodeStr)[0];

      if (nextToken && tokenTypesAllowed.includes(nextToken.type || '')) {
        const newText = curName + nextToken.text;
        const blockId = namesToIds[newText];
        if (blockId) {
          replaceTextWithSmartRef(
            editor,
            nextStrPath,
            nextToken.text.length,
            blockId
          );
          removeNodes(editor, { at: path });
          return true;
        }
        deleteText(editor, {
          at: nextStrPath,
          unit: 'character',
          distance: nextNodeStr.length,
        });
        removeNodes(editor, { at: path });
        insertText(editor, newText, { at: path });
        return true;
      }
    }
  }
  return false;
};

const replaceTextWithSmartRef = (
  editor: MyEditor,
  at: Point,
  distance: number,
  blockId: string
) => {
  deleteText(editor, {
    at,
    unit: 'character',
    distance,
  });
  const smartRef: SmartRefElement = {
    id: nanoid(),
    type: ELEMENT_SMART_REF,
    blockId,
    children: [{ text: '' }],
  };
  insertNodes(editor, [smartRef, { text: '' }]);
};
