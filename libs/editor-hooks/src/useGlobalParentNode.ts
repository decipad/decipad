import { MyElement, MyNode } from '@decipad/editor-types';
import { useEditorController } from './useActiveEditor';
import { TNode, isElement } from '@udecode/plate-common';

const findGlobalNode = <TN extends TNode>(
  children: TNode[],
  selector: (node: TNode) => boolean
): TN | undefined => {
  const found = children.find(selector);
  if (found) {
    return found as TN;
  }
  for (const child of children) {
    if (isElement(child)) {
      const foundInChild = findGlobalNode(child.children, selector);
      if (foundInChild) {
        return foundInChild as TN;
      }
    }
  }
  return undefined;
};

export const useGlobalParentNode = (el: MyElement): MyNode | undefined => {
  const controller = useEditorController();
  if (controller) {
    return findGlobalNode(controller.children, (node) => {
      return (
        isElement(node) && node.children.some((child) => child.id === el.id)
      );
    });
  }
  return undefined;
};
