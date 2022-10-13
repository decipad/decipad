import { Computer, getUsedIdentifiers, tokenize } from '@decipad/computer';
import {
  ELEMENT_SMART_REF,
  MyEditor,
  MyNode,
  SmartRefElement,
} from '@decipad/editor-types';
import {
  getEndPoint,
  getNextNode,
  getNodeString,
  getPreviousNode,
  getStartPoint,
  insertNodes,
  insertText,
  isElement,
  removeNodes,
  setSelection,
} from '@udecode/plate';
import { nanoid } from 'nanoid';
import { Location, Path, Point, Range } from 'slate';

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

  // text
  if (!isElement(node)) {
    const fullStr = getNodeString(node);
    const tokens = getUsedIdentifiers(fullStr);

    for (const token of tokens) {
      if (!token.isDeclaration) {
        const blockId = namesToIds[token.text];
        if (blockId) {
          const start = { path, offset: token.start };
          const end = { path, offset: token.end };
          const textRange = { anchor: start, focus: end };
          const inside =
            editor.selection &&
            !!Range.intersection(editor.selection, textRange);

          // dont replace if selection is inside or right next to the var name
          if (inside) {
            return false;
          }
          replaceTextWithSmartRef(editor, textRange, blockId);
          return true;
        }
      }
    }
    return false;
  }
  // smart ref
  if (node.type === ELEMENT_SMART_REF) {
    const curName = idsToNames[node.blockId];

    const nextEntry = getNextNode(editor, { at: path });
    if (nextEntry) {
      const [nextNode, nextPath] = nextEntry;
      const nextNodeStr = getNodeString(nextNode);
      const nextToken = tokenize(nextNodeStr)[0];

      if (nextToken) {
        const nodeStartPoint = getStartPoint(editor, path);
        const tokenEndPoint = {
          path: nextPath,
          offset: nextToken.offset + nextToken.text.length,
        };

        if (tokenTypesAllowed.includes(nextToken.type || '')) {
          const newText = curName + nextToken.text;
          const blockId = namesToIds[newText];
          const textRange = { anchor: nodeStartPoint, focus: tokenEndPoint };
          const notInside =
            !editor.selection ||
            !Range.intersection(editor.selection, textRange);

          // smart ref name char + following chars match another var name
          // replace current smart ref with another
          if (blockId && notInside) {
            replaceTextWithSmartRef(editor, textRange, blockId);
            removeNodes(editor, { at: path });
            return true;
          }
          // no match, replace smart ref with text
          insertText(editor, newText, { at: textRange });
          return true;
        }
      }
    }
    const prevEntry = getPreviousNode(editor, { at: path });
    if (prevEntry) {
      const [prevNode, prevPath] = prevEntry;
      const prevNodeStr = getNodeString(prevNode);
      const tokens = tokenize(prevNodeStr);
      const prevToken = tokens[tokens.length - 1];

      if (prevToken) {
        const nodeEndPoint = getEndPoint(editor, path);
        const tokenStartPoint = {
          path: prevPath,
          offset: prevToken.offset,
        };

        if (tokenTypesAllowed.includes(prevToken.type || '')) {
          const newText = prevToken.text + curName;
          const blockId = namesToIds[newText];
          const textRange = { focus: nodeEndPoint, anchor: tokenStartPoint };
          const notInside =
            !editor.selection ||
            !Range.intersection(editor.selection, textRange);

          // smart ref name char + following chars match another var name
          // replace current smart ref with another
          if (blockId && notInside) {
            replaceTextWithSmartRef(editor, textRange, blockId);
            removeNodes(editor, { at: path });
            return true;
          }
          // no match, replace smart ref with text
          const tokenEndPoint = {
            path: tokenStartPoint.path,
            offset: tokenStartPoint.offset + prevToken.text.length,
          };
          smartRefToText(editor, path, newText, tokenEndPoint);
          return true;
        }
      }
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

const replaceTextWithSmartRef = (
  editor: MyEditor,
  textRange: Range,
  blockId: string
) => {
  const smartRef: SmartRefElement = {
    id: nanoid(),
    type: ELEMENT_SMART_REF,
    blockId,
    children: [{ text: '' }],
  };
  insertNodes(editor, [{ text: '' }, smartRef, { text: '' }], {
    at: textRange,
  });
  // setSelection(editor, { focus: point, anchor: point });
};
