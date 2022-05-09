import {
  BlockElement,
  CodeLineElement,
  ELEMENT_CODE_LINE,
  ELEMENT_PARAGRAPH,
} from '@decipad/editor-types';
import { tokenize, Token } from '@decipad/language';
import { pluginStore } from '@decipad/editor-utils';
import { getBlockAbove, setNodes } from '@udecode/plate';
import { NodeEntry, Node } from 'slate';
import { createOnKeyDownPluginFactory } from '../../pluginFactories';

type LastFormattedBlock = null | {
  readonly id: string;
  readonly text: string;
};

interface AutoFormatCodeBlockPluginStore {
  lastFormattedBlock?: LastFormattedBlock;
}

const pluginName = 'AUTO_FORMAT_CODE_BLOCK_PLUGIN';

interface SignalsAssignmentReturnValue {
  isEqualAtTheStart: boolean;
  isEqualSignAfterOneWord: boolean;
}

const isEmptySpace = (token: Token) => token.type === 'ws';

const signalsAssignment = (text: string): SignalsAssignmentReturnValue => {
  const tokens = tokenize(text);

  /*
        1. Total length of the node text is only one token (character or word).
        2. That token is an equal sign.
        3. The equal sign has an offset of 0 meaning that is has no empty space before it.
      */
  const isEqualAtTheStart =
    tokens.length === 1 &&
    tokens[0].type === 'equalSign' &&
    tokens[0].offset === 0;

  /*
        1. The length of the node text is exactly 2 words.
        2. First word is an identifier type (not a number for example).
        3. The Second word is an equal sign.
        4. The first word has an offset of 0 meaning there is no empty space before it.
      */

  let isEqualSignAfterOneWord = false;
  if (tokens.length >= 2) {
    const [firstToken, ...middleTokens] = tokens;
    const lastToken = middleTokens.pop();
    isEqualSignAfterOneWord =
      firstToken.type === 'identifier' &&
      (middleTokens.length > 0 || lastToken?.type === 'equalSign') &&
      middleTokens.every(isEmptySpace) &&
      (lastToken?.type === 'equalSign' || lastToken?.type === 'isOperator');
  }

  return {
    isEqualAtTheStart,
    isEqualSignAfterOneWord,
  };
};

export const createAutoFormatCodeBlockPlugin = createOnKeyDownPluginFactory({
  name: pluginName,
  plugin: (editor) => {
    return (event) => {
      const store = pluginStore<AutoFormatCodeBlockPluginStore>(
        editor,
        pluginName,
        () => ({})
      );
      const hasModifiers = event.ctrlKey || event.altKey || event.metaKey;

      if (!hasModifiers && (event.key === '=' || event.key === 's')) {
        const entry = getBlockAbove(editor);

        if (!entry) return;

        const [node] = entry as NodeEntry<BlockElement>;

        if (node.type !== ELEMENT_PARAGRAPH || node.children.length > 1) return;
        const nodeText = `${Node.string(node)}${event.key}`;

        const { isEqualSignAfterOneWord, isEqualAtTheStart } =
          signalsAssignment(nodeText);

        if (isEqualSignAfterOneWord || isEqualAtTheStart) {
          if (isEqualAtTheStart) {
            event.preventDefault(); // Do not type the = when it's only an equal sign
          }
          setNodes(editor, { type: ELEMENT_CODE_LINE });
          store.lastFormattedBlock = {
            id: node.id,
            text: isEqualSignAfterOneWord ? nodeText : Node.string(node),
          };
        }
      } else if (!hasModifiers && event.key === 'Backspace') {
        const entry = getBlockAbove(editor, {
          match: (n) => n.type === ELEMENT_CODE_LINE,
        });

        if (!entry) return;

        const [node, path] = entry as NodeEntry<CodeLineElement>;

        const nodeText = Node.string(node);

        if (nodeText === '') {
          event.preventDefault();
          setNodes(editor, { type: ELEMENT_PARAGRAPH }, { at: path });
        }

        const { lastFormattedBlock } = store;

        if (
          lastFormattedBlock &&
          node.id === lastFormattedBlock.id &&
          nodeText === lastFormattedBlock.text
        ) {
          event.preventDefault();
          setNodes(editor, { type: ELEMENT_PARAGRAPH }, { at: path });
          delete store.lastFormattedBlock;
        }
      } else {
        delete store.lastFormattedBlock;
      }
    };
  },
});
