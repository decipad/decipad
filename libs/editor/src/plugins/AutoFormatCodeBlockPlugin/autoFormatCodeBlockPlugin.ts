import { tokenize } from '@decipad/language';
import {
  getAbove,
  getBlockAbove,
  PlatePlugin,
  setNodes,
  unwrapCodeBlock,
} from '@udecode/plate';
import isHotkey from 'is-hotkey';
import { ELEMENT_CODE_BLOCK, ELEMENT_PARAGRAPH } from '../../elements';

export const createAutoFormatCodeBlockPlugin = (): PlatePlugin => {
  let isUndoable = false;
  return {
    onKeyDown: (editor) => (event) => {
      if (isHotkey('=', event)) {
        const entry = getBlockAbove(editor);

        if (!entry) return;

        const [node] = entry;

        if (node.type === ELEMENT_PARAGRAPH) {
          const nodeText = `${node.children[0].text}=`;
          const tokens = tokenize(nodeText).filter(
            (token) => token.type !== 'ws'
          );

          const isEqualSignAfterOneWord =
            tokens.length === 2 && tokens[1].type === 'equalSign';
          const isEqualAtTheStart =
            tokens.length === 1 && tokens[0].type === 'equalSign';

          if (isEqualSignAfterOneWord) {
            setNodes(editor, {
              type: ELEMENT_CODE_BLOCK,
            });
            isUndoable = true;
          }

          if (isEqualAtTheStart) {
            event.preventDefault();
            setNodes(editor, {
              type: ELEMENT_CODE_BLOCK,
            });
            isUndoable = true;
          }
        }
      }

      if (isHotkey('backspace', event) && isUndoable) {
        event.preventDefault();
        const { selection } = editor;

        if (selection) {
          const entry = getAbove(editor, {
            match: (n) => n.type === ELEMENT_CODE_BLOCK,
          });

          if (entry) {
            const [node, path] = entry;
            unwrapCodeBlock(editor);
            setNodes(editor, { type: ELEMENT_PARAGRAPH }, { at: path });

            if (node.children[0].children[0].text === '') {
              editor.insertText('=');
            }

            isUndoable = false;
          }
        }
      }

      if (!isHotkey('backspace', event) && !isHotkey('=', event)) {
        isUndoable = false;
      }
    },
  };
};
