import { ELEMENT_CODE_LINE, MyPlatePlugin } from '@decipad/editor-types';
import { decorateCode } from '@decipad/editor-utils';
import { Computer } from '@decipad/computer';
import { deserializeCodeLineHtml } from './deserializeCodeLineHtml';
import { serializeCodeLineHtml } from './serializeCodeLineHtml';
import { onDropCodeLine } from './onDropCodeLine';
import CodeLine from './CodeLine';
import { withCodeLine } from './withCodeLine';
import { onKeyDownCodeLine } from './onKeyDownCodeLine';
import { createCodeLineCursorPlugin } from './plugins/createCodeLineCursorPlugin';

export const createCodeLinePlugin = (computer: Computer): MyPlatePlugin => ({
  key: ELEMENT_CODE_LINE,
  isElement: true,
  component: CodeLine,
  deserializeHtml: deserializeCodeLineHtml,
  serializeHtml: serializeCodeLineHtml,
  decorate: decorateCode(ELEMENT_CODE_LINE),
  withOverrides: withCodeLine,
  handlers: {
    onDrop: onDropCodeLine,
    onKeyDown: onKeyDownCodeLine(computer),
  },
  plugins: [createCodeLineCursorPlugin(computer)],
});
