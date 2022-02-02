import { tokenize } from '@decipad/language';
import { getParent, PlatePlugin, setNodes } from '@udecode/plate';
import { Range } from 'slate';
import { ELEMENT_CODE_BLOCK, ELEMENT_PARAGRAPH } from '../../elements';

export const createAutoFormatCodeBlockPlugin = (): PlatePlugin => ({
  onKeyDown: (editor) => (event) => {
    const { selection } = editor;

    if (selection) {
      const cursor = Range.start(selection);
      const parentEntry = getParent(editor, cursor);

      if (parentEntry) {
        const [node] = parentEntry;

        if (node.type === ELEMENT_PARAGRAPH) {
          const tokens = tokenize(node.children[0].text).filter(
            (tok) => tok.type !== 'ws'
          );

          const startsWithEqual =
            tokens.length === 1 && tokens[0].type === 'equalSign';
          const variableToCodeBlock =
            tokens.length === 2 && tokens[1].type === 'equalSign';

          if (startsWithEqual || variableToCodeBlock) {
            event?.preventDefault();
            setNodes(editor, {
              type: ELEMENT_CODE_BLOCK,
            });
            editor.insertText(' ');
            if (startsWithEqual) editor.deleteBackward('word');
          }
        }
      }
    }
  },
});
