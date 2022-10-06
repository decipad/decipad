/* eslint-disable no-param-reassign */
import { Computer, getUsedIdentifiers } from '@decipad/computer';
import {
  ELEMENT_CODE_LINE,
  ELEMENT_SMART_REF,
  MyEditor,
  MyNodeEntry,
  SmartRefElement,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { deleteText, getNodeChildren, getNodeString, insertNodes, isElement, unwrapNodes } from '@udecode/plate';
import { nanoid } from 'nanoid';
import { createNormalizerPluginFactory } from '../../pluginFactories';
import { normalizeExcessProperties } from '../../utils/normalize';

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

    console.log('for', isElement(lineChildNode), lineChildNode.type, getNodeString(lineChildNode));
    // Children must be text or SmartRef
    if (isElement(lineChildNode)) {
      if (lineChildNode.type !== ELEMENT_SMART_REF) {
        unwrapNodes(editor, { at: lineChildPath });
      }

      return true;
    }

    // Text must be plain
    if (normalizeExcessProperties(editor, lineChild)) {
      return true;
    }

    const tokens = getUsedIdentifiers(getNodeString(lineChildNode));
    const nameEntries = computer.getNamesDefined()
                                .filter((n) => n.kind === 'variable')
                                .map((n) => ([n.name, n.blockId]));
    const names = Object.fromEntries(nameEntries);
    console.log({tokens, names: computer.getNamesDefined()})

    for(const token of tokens){
      if(!token.isDeclaration){
        const blockId = names[token.text];
        if(blockId){
          deleteText(editor, {
            at: {path: lineChildPath, offset: token.start}, 
            unit: 'character',
            distance: token.end-token.start
          });
          const smartRef: SmartRefElement = {
            id: nanoid(),
            type: ELEMENT_SMART_REF,
            blockId,
            children: [{ text: '' }],
          };
          insertNodes(editor, smartRef);
        }
      }
    }

  }

  return false;
};

export const createNormalizeCodeLinePlugin = (computer: Computer) => createNormalizerPluginFactory({
  name: 'NORMALIZE_CODE_LINE_PLUGIN',
  elementType: ELEMENT_CODE_LINE,
  plugin: normalizeCodeLine(computer),
});
