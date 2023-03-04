import { Computer, getUsedIdentifiers, tokenize } from '@decipad/computer';
import {
  ELEMENT_SMART_REF,
  MyEditor,
  MyNode,
  SmartRefElement,
} from '@decipad/editor-types';
import {
  getNextNode,
  getNodeChildren,
  getNodeString,
  isElement,
  setSelection,
  withoutNormalizing,
} from '@udecode/plate';
import { nanoid } from 'nanoid';
import { Location, Path, Point, Range } from 'slate';
import { createInsertText, createRemoveNodes } from '@decipad/editor-ops';
import { insertNodes } from './insertNodes';

export const convertCodeSmartRefs = (
  editor: MyEditor,
  path: Path,
  computer: Computer
) => {
  const keepGoing = true;
  outer: while (keepGoing) {
    const children = Array.from(getNodeChildren(editor, path));
    for (const lineChild of children) {
      const [lineChildNode, lineChildPath] = lineChild;
      // add or extend smart refs
      if (handleNode(lineChildNode, lineChildPath, editor, computer)) {
        continue outer;
      }
    }
    return;
  }
};

export const handleNode = (
  node: MyNode,
  path: Path,
  editor: MyEditor,
  computer: Computer
) => {
  const names = computer
    .getNamesDefined()
    .filter((n) => !!n.blockId)
    .filter((n) => n.kind === 'variable' || n.kind === 'column')
    .map((n) => [n.name, n.blockId]);
  const namesToIds: { [name: string]: string } = Object.fromEntries(names);
  const idsToNames: { [blockId: string]: string } = Object.fromEntries(
    names.map((n) => [n[1], n[0]])
  );

  // text
  if (!isElement(node)) {
    return handleTextNode(node, path, editor, namesToIds);
  }
  // smart ref
  if (node.type === ELEMENT_SMART_REF) {
    return handleSmartRefNode(node, path, editor, idsToNames);
  }

  return false;
};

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
    const nextTokens = tokenize(nextNodeStr).filter((t) => t?.type !== 'ws');

    // turn smart ref into text if it's in the LHS of a declaration
    if (nextTokens[0]?.type === 'equalSign') {
      const insertText = createInsertText(
        'convertSmartRefs.handleSmartRefNode'
      );
      const removeNodes = createRemoveNodes(
        'convertSmartRefs.handleSmartRefNode'
      );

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
const handleTextNode = (
  node: MyNode,
  path: Path,
  editor: MyEditor,
  namesToIds: { [name: string]: string }
) => {
  const fullStr = getNodeString(node);
  const identifs = getUsedIdentifiers(fullStr);

  for (const token of identifs) {
    if (!token.isDeclaration && !token.isBeforeDot) {
      const blockId = namesToIds[token.text];
      if (blockId) {
        const start = { path, offset: token.start };
        const end = { path, offset: token.end };
        const textRange = { anchor: start, focus: end };
        const inside =
          editor.selection && !!Range.intersection(editor.selection, textRange);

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
};

export const smartRefToText = (
  editor: MyEditor,
  smartRefLocation: Location,
  text: string,
  textPoint: Point
) => {
  const insertText = createInsertText('convertSmartRefs.smartRefToText');
  const removeNodes = createRemoveNodes('convertSmartRefs.smartRefToText');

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
};
