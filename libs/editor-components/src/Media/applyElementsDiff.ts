import {
  DrawElement,
  DrawElements,
  DrawElementDescendant,
  MyEditor,
} from '@decipad/editor-types';
import {
  findNode,
  findNodePath,
  insertNodes,
  removeNodes,
  setNodes,
  withoutNormalizing,
} from '@udecode/plate';
import { dequal } from 'dequal';
import { Path } from 'slate';

const removeRemoved = (
  editor: MyEditor,
  elementsBefore: DrawElements,
  elementsAfter: DrawElements
) => {
  for (const elBefore of elementsBefore) {
    if (!elementsAfter.find((el) => el.id === elBefore.id)) {
      const path = findNodePath(editor, elBefore);
      if (path) {
        removeNodes(editor, { at: path });
      }
    }
  }
};

const addAdded = (
  editor: MyEditor,
  parentPath: Path,
  elementsBefore: DrawElements,
  elementsAfter: DrawElements
) => {
  for (const elAfter of elementsAfter) {
    console.log('parentPath:', parentPath);
    if (!elementsBefore.find((el) => el.id === elAfter.id)) {
      const parent = findNode<DrawElement>(editor, { at: parentPath });
      if (parent) {
        console.log('parent:', parent[0]);
        const newElementPath = [...parentPath, parent[0].children.length];
        console.log('inserting element at', newElementPath);
        insertNodes(editor, [elAfter], { at: newElementPath });
      }
    }
  }
};

const diffElements = (
  elementBefore: DrawElementDescendant,
  elementAfter: DrawElementDescendant
): Partial<DrawElementDescendant> => {
  const diff: Partial<DrawElementDescendant> = {};
  // get modified props
  for (const [key, value] of Object.entries(elementBefore)) {
    const valueAfter = elementAfter[key as keyof typeof elementAfter];
    if (!dequal(value, valueAfter)) {
      Object.assign(diff, { [key]: valueAfter });
    }
  }

  // get new props
  for (const [key, value] of Object.entries(elementAfter)) {
    // eslint-disable-next-line no-prototype-builtins
    if (!elementBefore.hasOwnProperty(key)) {
      diff[key as keyof DrawElementDescendant] = value;
    }
  }

  return diff;
};

const modifyModified = (
  editor: MyEditor,
  elementsBefore: DrawElements,
  elementsAfter: DrawElements
) => {
  for (const elBefore of elementsBefore) {
    const elAfter = elementsAfter.find((el) => el.id === elBefore.id);
    if (elAfter && !dequal(elBefore, elAfter)) {
      const path = findNodePath(editor, elBefore);
      if (path) {
        const diff = diffElements(elBefore, elAfter);
        if (!diff.children) {
          diff.children = [{ text: '' }];
        }
        setNodes(editor, diff, { at: path });
      }
    }
  }
};

export const applyElementsDiff = (
  editor: MyEditor,
  parentPath: Path,
  elementsBefore: DrawElements,
  elementsAfter: DrawElements
): void => {
  withoutNormalizing(editor, () => {
    removeRemoved(editor, elementsBefore, elementsAfter);
    addAdded(editor, parentPath, elementsBefore, elementsAfter);
    modifyModified(editor, elementsBefore, elementsAfter);
  });
  // removed elements
};
