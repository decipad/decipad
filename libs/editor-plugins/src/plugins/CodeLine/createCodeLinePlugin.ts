import { Computer } from '@decipad/computer';
import {
  ELEMENT_CODE_LINE,
  MyEditor,
  MyPlatePlugin,
} from '@decipad/editor-types';
import { CodeLine } from '@decipad/editor-components';
import { decorateTextSyntax } from '@decipad/editor-utils';
import React from 'react';
import { deserializeCodeLineHtml } from './deserializeCodeLineHtml';
import { serializeCodeLineHtml } from './serializeCodeLineHtml';
import { onDropCodeLine } from './onDropCodeLine';
import { onDropTableCell } from './onDropTableCell';

export const createCodeLinePlugin = (computer: Computer): MyPlatePlugin => ({
  key: ELEMENT_CODE_LINE,
  isElement: true,
  component: CodeLine,
  deserializeHtml: deserializeCodeLineHtml,
  serializeHtml: serializeCodeLineHtml,
  decorate: decorateTextSyntax(computer, ELEMENT_CODE_LINE),
  handlers: {
    onDrop: (editor: MyEditor) => (event: React.DragEvent) => {
      onDropCodeLine(editor)(event);
      onDropTableCell(editor)(event);
    },
  },
});
