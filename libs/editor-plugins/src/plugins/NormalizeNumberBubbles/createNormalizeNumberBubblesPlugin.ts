import {
  // ELEMENT_NUMBER_BUBBLE,
  MyEditor,
  MyNodeEntry,
  ELEMENT_PARAGRAPH,
} from '@decipad/editor-types';
import // getNodeChildren,
// getPreviousNode,
// getStartPoint,
// insertText,
// isElement,
// isText,
// removeNodes,
'@udecode/plate';
import { createNormalizerPluginFactory } from '../../pluginFactories';

const normalizeNumberBubbles = (editor: MyEditor) => (entry: MyNodeEntry) => {
  //  const [node, path] = entry;

  //  if (isElement(node) && node.type === ELEMENT_PARAGRAPH) {
  //    for (const childEntry of getNodeChildren(editor, path)) {
  //      const [childNode, childPath] = childEntry;

  //      if (isElement(childNode) && childNode.type === ELEMENT_NUMBER_BUBBLE) {
  //        const prevNode1 = getPreviousNode(editor, { at: childPath });
  //        console.log({ childNode, prevNode1 });
  //        if (prevNode1 && isText(prevNode1[0])) {
  //          if (prevNode1[0].text.match(/^\s*-\s*$/)) {
  //            console.log('XXXXXXXXXXXX');
  //            //wrapNodes(editor, {type: ELEMENT_NUMBER_BUBBLE} as NumberBubbleElement, {at: prevNode1[1]})
  //            //mergeNodes(editor, {at: childPath})
  //            insertText(editor, '-', { at: getStartPoint(editor, childPath) });
  //            removeNodes(editor, { at: prevNode1[1] });

  //            //insertNodes(editor, {text: '-'}, {at: getStartPoint(editor, childPath)})
  //          }
  //          const prevNode2 = getPreviousNode(editor, { at: prevNode1[1] });
  //          //else if (isElement(childNode) && childNode.type === ELEMENT_NUMBER_BUBBLE){

  //          //if (prevNode1 && isElement(prevNode1) && isText(prevNode1,fw)){
  //          //}
  //        }
  //      }
  //    }
  //  }
  return false;
};

export const createNormalizeNumberBubblesPlugin = createNormalizerPluginFactory(
  {
    name: 'NORMALIZE_NUMBER_BUBBLES_PLUGIN',
    plugin: normalizeNumberBubbles,
    elementType: ELEMENT_PARAGRAPH,
  }
);
