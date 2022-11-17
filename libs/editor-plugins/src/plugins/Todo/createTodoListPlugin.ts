import { createTPluginFactory, ELEMENT_TODO_LI } from '@decipad/editor-types';
import { HotkeyPlugin, onKeyDownToggleElement } from '@udecode/plate';

export const createTodoListPlugin = createTPluginFactory<HotkeyPlugin>({
  key: ELEMENT_TODO_LI,
  isElement: true,
  handlers: {
    onKeyDown: onKeyDownToggleElement,
  },
  options: {
    hotkey: ['mod+opt+4', 'mod+shift+4'],
  },
});
