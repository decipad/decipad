import {
  DrawElement,
  DrawElementDescendant,
  MyEditor,
} from '@decipad/editor-types';
import {
  findNodePath,
  insertNodes,
  removeNodes,
  setNodes,
  withoutNormalizing,
} from '@udecode/plate';
import { dequal } from 'dequal';
import { NodeEntry } from 'slate';

const removeRemoved = (
  editor: MyEditor,
  elementsBefore: Array<DrawElementDescendant>,
  elementsAfter: Array<DrawElementDescendant>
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
  parent: NodeEntry<DrawElement>,
  elementsBefore: Array<DrawElementDescendant>,
  elementsAfter: Array<DrawElementDescendant>
) => {
  for (const elAfter of elementsAfter) {
    if (!elementsBefore.find((el) => el.id === elAfter.id)) {
      const newElementPath = [...parent[1], parent[0].children.length];
      const insertNode = {
        ...elAfter,
        children: [{ text: '' }],
      } as DrawElementDescendant;
      insertNodes(editor, [insertNode], { at: newElementPath });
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
  elementsBefore: Array<DrawElementDescendant>,
  elementsAfter: Array<DrawElementDescendant>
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
  parent: NodeEntry<DrawElement>,
  elementsBefore: Array<DrawElementDescendant>,
  elementsAfter: Array<DrawElementDescendant>
): void => {
  withoutNormalizing(editor, () => {
    removeRemoved(editor, elementsBefore, elementsAfter);
    addAdded(editor, parent, elementsBefore, elementsAfter);
    modifyModified(editor, elementsBefore, elementsAfter);
  });
  // removed elements
};
