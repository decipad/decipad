import { Computer } from '@decipad/computer';
import {
  StructuredInput,
  StructuredInputChildren,
  StructuredInputParent,
} from '@decipad/editor-components';
import {
  ELEMENT_STRUCTURED_IN,
  ELEMENT_STRUCTURED_IN_CHILD,
  ELEMENT_STRUCTURED_IN_PARENT,
  MyPlatePlugin,
} from '@decipad/editor-types';
import { insertStructuredInput } from '@decipad/editor-utils';
import { getEndPoint, getNextNode } from '@udecode/plate';
import { createOnKeyDownPluginFactory } from '../../pluginFactories';
import { setSelection } from '../NormalizeCodeBlock/utils';

export const createStructuredInputPlugin = (
  getAvailableIdentifier: Computer['getAvailableIdentifier']
): MyPlatePlugin => ({
  key: ELEMENT_STRUCTURED_IN_PARENT,
  isElement: true,
  isVoid: false,
  component: StructuredInputParent,
  plugins: [
    {
      key: ELEMENT_STRUCTURED_IN,
      isElement: true,
      isVoid: false,
      component: StructuredInput,
    },
    {
      key: ELEMENT_STRUCTURED_IN_CHILD,
      isElement: true,
      component: StructuredInputChildren,
    },
    createOnKeyDownPluginFactory({
      name: 'STRUCTURED_INPUT_KEYBOARD',
      plugin:
        (editor) =>
        (event): boolean | void => {
          const { selection } = editor;
          if (!selection) return false;
          const oldPath = selection.anchor.path;
          const name = oldPath.at(2) === 0;

          const node = editor.children[oldPath[0]];
          if (node.type !== ELEMENT_STRUCTURED_IN_PARENT) return;

          if (event.key === 'Tab') {
            event.preventDefault();
            event.stopPropagation();
            const path = [...selection.anchor.path];
            if (name) {
              path[2] = 1;
              setSelection(editor, {
                anchor: {
                  offset: 0,
                  path,
                },
                focus: getEndPoint(editor, path),
              });
            } else if (node.children.length - 1 > oldPath[1]) {
              path[1] += 1;
              path[2] = 0;
              setSelection(editor, {
                anchor: {
                  offset: 0,
                  path,
                },
                focus: getEndPoint(editor, path),
              });
            } else {
              insertStructuredInput(
                editor,
                [path[0] + 1],
                getAvailableIdentifier
              );
            }
          } else if (event.key === 'ArrowDown') {
            if (!name && node.children.length - 1 === oldPath[1]) {
              event.preventDefault();
              event.stopPropagation();
              const nextPath = getNextNode(editor, { at: [oldPath[0]] });
              if (!nextPath) return;

              setSelection(editor, {
                anchor: { offset: 0, path: nextPath[1] },
                focus: { offset: 0, path: nextPath[1] },
              });
            }
          }
        },
    })(),
  ],
});
