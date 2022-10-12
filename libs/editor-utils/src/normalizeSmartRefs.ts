import { Computer, getUsedIdentifiers, tokenize } from '@decipad/computer';
import {
  ELEMENT_SMART_REF,
  MyEditor,
  MyNode,
  SmartRefElement,
} from '@decipad/editor-types';
import {
  deleteText,
  getEndPoint,
  getNextNode,
  getNextNodeStartPoint,
  getNodeString,
  getPreviousNode,
  insertNodes,
  insertText,
  isElement,
  removeNodes,
  setSelection,
} from '@udecode/plate';
import { nanoid } from 'nanoid';
import { Path, Point, Range } from 'slate';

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

    for (const token of tokens) {
      if (!token.isDeclaration) {
        const blockId = namesToIds[token.text];
        if (blockId) {
          const start = { path, offset: token.start };
          const end = { path, offset: token.end };
          // dont replace if selection is inside or right next to reference
          if (
            editor.selection &&
            Range.intersection(editor.selection, { anchor: start, focus: end })
          ) {
            return false;
          }
          replaceTextWithSmartRef(editor, start, end.offset, blockId);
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
  start: Point,
  endOffset: number,
  blockId: string
) => {
  const oldSelection = editor.selection;
  deleteText(editor, {
    at: start,
    unit: 'character',
    distance: endOffset - start.offset,
  });
  const smartRef: SmartRefElement = {
    id: nanoid(),
    type: ELEMENT_SMART_REF,
    blockId,
    children: [{ text: '' }],
  };
  setSelection(editor, { focus: start, anchor: start });
  insertNodes(editor, [smartRef, { text: '' }]);
  const point = getNextNodeStartPoint(editor, editor.selection!.focus.path);
  if(point && oldSelection){
    point.offset = oldSelection?.focus.offset-endOffset;
    setSelection(editor, { focus: point, anchor: point });
  }
};
