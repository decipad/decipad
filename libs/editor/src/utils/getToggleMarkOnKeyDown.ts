import {
  ELEMENT_CODE_BLOCK,
  ELEMENT_CODE_LINE,
  getParent,
  getPlatePluginOptions,
  isElement,
  KeyboardHandler,
  SPEditor,
  toggleMark,
} from '@udecode/plate';
import isHotkey from 'is-hotkey';

export const getToggleMarkOnKeyDown =
  <T extends SPEditor = SPEditor>(pluginKey: string): KeyboardHandler<T> =>
  (editor) =>
  (e) => {
    const { hotkey, type, clear } = getPlatePluginOptions(editor, pluginKey);
    const { selection } = editor;

    if (!hotkey) return;

    if (selection && isHotkey(hotkey, e as unknown as KeyboardEvent)) {
      e.preventDefault();

      const parentNode = getParent(editor, selection);

      if (!parentNode) return;

      const [node] = parentNode;

      if (
        isElement(node) &&
        [ELEMENT_CODE_BLOCK, ELEMENT_CODE_LINE].includes(node.type)
      )
        return;
      toggleMark(editor, type, clear);
    }
  };
