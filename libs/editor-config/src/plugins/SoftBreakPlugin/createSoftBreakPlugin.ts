import { ELEMENT_BLOCKQUOTE, ELEMENT_CODE_LINE } from '@decipad/editor-types';
import { PlatePlugin } from '@udecode/plate';
import { filterStatementSeparator } from './filterStatementSeparator';
import { getSoftBreakOnKeyDown } from './getSoftBreakOnKeyDown';

/**
 * Insert soft break following configurable rules.
 * Each rule specifies a hotkey and query options.
 */
export const createSoftBreakPlugin = (): // options: SoftBreakPluginOptions = {}
PlatePlugin => ({
  key: 'SOFT_BREAK_PLUGIN',
  handlers: {
    onKeyDown: getSoftBreakOnKeyDown({
      rules: [
        {
          hotkey: 'shift+enter',
          query: {
            exclude: [ELEMENT_CODE_LINE],
          },
        },
        {
          hotkey: 'enter',
          query: {
            allow: [ELEMENT_BLOCKQUOTE],
          },
        },
        {
          hotkey: 'enter',
          query: {
            allow: [ELEMENT_CODE_LINE],
            filter: filterStatementSeparator,
          },
        },
      ],
    }),
  },
});
