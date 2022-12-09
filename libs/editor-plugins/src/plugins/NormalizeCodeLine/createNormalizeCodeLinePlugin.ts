/* eslint-disable no-param-reassign */
import { Computer } from '@decipad/computer';
import {
  ELEMENT_CODE_LINE,
  ELEMENT_SMART_REF,
  MyEditor,
  MyNodeEntry,
} from '@decipad/editor-types';
import { assertElementType, normalizeSmartRefs } from '@decipad/editor-utils';
import {
  deleteText,
  getNodeChildren,
  getPointAfter,
  insertText,
  isDefined,
  isElement,
  isText,
  unwrapNodes,
  withoutNormalizing,
} from '@udecode/plate';
import { createNormalizerPlugin } from '../../pluginFactories';
import { normalizeExcessProperties } from '../../utils/normalize';

const normalizeCodeLine =
  (computer: Computer) => (editor: MyEditor) => (entry: MyNodeEntry) => {
    const [node, path] = entry;

    assertElementType(node, ELEMENT_CODE_LINE);

    // Code line
    const children = Array.from(getNodeChildren(editor, path));

    let index = 0;
    for (const lineChild of children) {
      const [lineChildNode, lineChildPath] = lineChild;

      // first text
      if (!index) {
        if (isText(lineChildNode)) {
          const { text } = lineChildNode;
          const equalIndex = text.indexOf('=');
          if (equalIndex > 0) {
            const charBefore = text[equalIndex - 1];

            // if there is no space before =
            if (charBefore !== ' ') {
              // insert space before =
              insertText(editor, ' ', {
                at: {
                  offset: equalIndex,
                  path: lineChildPath,
                },
              });
              return true;
            }

            const pointAfter = getPointAfter(editor, {
              offset: equalIndex,
              path: lineChildPath,
            });
            const charAfter = text[equalIndex + 1];

            // if there is no space after =
            if (
              pointAfter &&
              // Path.equals(pointAfter.path, lineChildPath) &&
              charAfter !== ' '
            ) {
              // insert space after =
              insertText(editor, ' ', {
                at: {
                  offset: equalIndex + 1,
                  path: lineChildPath,
                },
              });
              return true;
            }
          }
        }
      }

      if (isText(lineChildNode)) {
        const { text } = lineChildNode;

        console.log(text);

        // replace tabs by double space
        for (let charIndex = 0; charIndex < text.length; charIndex += 1) {
          const char = text[charIndex];

          if (charIndex < text.length - 1) {
            const charAfter = text[charIndex + 1];

            // if char is { and next char is not a new line
            if (
              char === '{' &&
              isDefined(charAfter) &&
              !['\n', '}'].includes(charAfter)
            ) {
              insertText(editor, '\n  ', {
                at: {
                  offset: charIndex + 1,
                  path: lineChildPath,
                },
              });
              return;
            }
          }

          if (char === '}') {
            // there is no char before
            if (!charIndex) {
              insertText(editor, '\n', {
                at: {
                  offset: charIndex,
                  path: lineChildPath,
                },
              });
              return;
            }

            const charBefore = text[charIndex - 1];

            if (isDefined(charBefore) && !['\n', '{'].includes(charBefore)) {
              insertText(editor, '\n', {
                at: {
                  offset: charIndex,
                  path: lineChildPath,
                },
              });
              return;
            }
          }

          if (char === '\t') {
            withoutNormalizing(editor, () => {
              deleteText(editor, {
                at: {
                  offset: charIndex,
                  path: lineChildPath,
                },
              });
              insertText(editor, '  ', {
                at: {
                  offset: charIndex,
                  path: lineChildPath,
                },
              });
            });
            return true;
          }
        }
      }

      // Children must be text or SmartRef
      if (
        isElement(lineChildNode) &&
        lineChildNode.type !== ELEMENT_SMART_REF
      ) {
        unwrapNodes(editor, { at: lineChildPath });
        return true;
      }

      // add or extend smart refs
      if (normalizeSmartRefs(lineChildNode, lineChildPath, editor, computer)) {
        return true;
      }

      // Text must be plain
      if (
        !isElement(lineChildNode) &&
        normalizeExcessProperties(editor, lineChild)
      ) {
        return true;
      }

      index += 1;
    }

    return false;
  };

export const createNormalizeCodeLinePlugin = (computer: Computer) =>
  createNormalizerPlugin({
    name: 'NORMALIZE_CODE_LINE_PLUGIN',
    elementType: ELEMENT_CODE_LINE,
    plugin: normalizeCodeLine(computer),
  });
