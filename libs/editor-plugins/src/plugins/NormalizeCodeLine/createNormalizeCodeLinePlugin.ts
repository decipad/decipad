/* eslint-disable no-param-reassign */
import { Computer, getUsedIdentifiers, tokenize } from '@decipad/computer';
import {
  ELEMENT_CODE_LINE,
  ELEMENT_SMART_REF,
  MyEditor,
  MyNode,
  MyNodeEntry,
  SmartRefElement,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { deleteText, getNextNode, getNodeChildren, getNodeString, insertNodes, isElement, removeNodes, unwrapNodes } from '@udecode/plate';
import { nanoid } from 'nanoid';
import { Path, Point } from 'slate';
import { createNormalizerPluginFactory } from '../../pluginFactories';
import { normalizeExcessProperties } from '../../utils/normalize';


const insertSmartRef = (node: MyNode, path: Path, editor: MyEditor, computer: Computer) => {
  const names = computer.getNamesDefined()
    .filter((n) => n.kind === 'variable')
    .map((n) => ([n.name, n.blockId]));
  const namesToIds = Object.fromEntries(names);
  const idsToNames = Object.fromEntries(names.map((n) => ([n[1], n[0]])));

  if (!isElement(node)) {
    const tokens = getUsedIdentifiers(getNodeString(node));

    for (const token of tokens) {
      if (!token.isDeclaration) {
        const blockId = namesToIds[token.text];
        if (blockId) {
          const at = { path: path, offset: token.start };
          replaceTextWithSmartRef(editor, at, token.end - token.start, blockId);
          return true;
        }
      }
    }
    return false;
  }
  if (node.type === ELEMENT_SMART_REF) {
    const curName = idsToNames[node.blockId];
    //const [nextNode] = getNextSiblingNodes(getParentNode(editor, path)!, path);
    const nextEntry = getNextNode(editor, {at: path});
    if (nextEntry) {
      const [nextNode, nextPath] = nextEntry;
      const nextStrPath = { path: nextPath, offset: 0 };
      const nextToken = tokenize(getNodeString(nextNode))[0];
      if(nextToken){
        const blockId = namesToIds[curName + nextToken.text];
        if (blockId) {
          replaceTextWithSmartRef(editor, nextStrPath, nextToken.text.length, blockId);
          removeNodes(editor, { at: path });
          return true;
        }
      }
    }
  }
  return false;
}


const replaceTextWithSmartRef = (editor: MyEditor, at: Point, distance: number, blockId: string) => {
  deleteText(editor, {
    at,
    unit: 'character',
    distance
  });
  const smartRef: SmartRefElement = {
    id: nanoid(),
    type: ELEMENT_SMART_REF,
    blockId,
    children: [{ text: '' }],
  };
  insertNodes(editor, [smartRef, { text: '' }]);
};

const normalizeCodeLine =
  (computer: Computer) =>
    (editor: MyEditor) =>
      (entry: MyNodeEntry) => {
        const [node, path] = entry;

        console.log('normalizeCodeLine')

        assertElementType(node, ELEMENT_CODE_LINE);
        // Code line
        for (const lineChild of getNodeChildren(editor, path)) {
          const [lineChildNode, lineChildPath] = lineChild;

          // Children must be text or SmartRef
          if (isElement(lineChildNode) && lineChildNode.type !== ELEMENT_SMART_REF) {
            unwrapNodes(editor, { at: lineChildPath });
          }

          // add or extend smart refs
          if (insertSmartRef(lineChildNode, lineChildPath, editor, computer)) {
            return true;
          }

          if (isElement(lineChildNode)) {
            return true;
          }

          // Text must be plain
          if (normalizeExcessProperties(editor, lineChild)) {
            return true;
          }

        }

        return false;
      };

export const createNormalizeCodeLinePlugin = (computer: Computer) => createNormalizerPluginFactory({
  name: 'NORMALIZE_CODE_LINE_PLUGIN',
  elementType: ELEMENT_CODE_LINE,
  plugin: normalizeCodeLine(computer),
});
