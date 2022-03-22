import { getText, PlatePlugin, TDescendant } from '@udecode/plate';
import { ELEMENT_CODE_LINE } from '@decipad/editor-types';
import { CodeLine } from '@decipad/editor-components';
import { NodeEntry, Range } from 'slate';
import { Computer } from '@decipad/language';
import { DECORATE_CODE_VARIABLE } from '../../constants';
import { getVariableRanges } from './getVariableRanges';

export const createCodeLinePlugin = (computer: Computer): PlatePlugin => ({
  key: ELEMENT_CODE_LINE,
  isElement: true,
  component: CodeLine,
  decorate:
    (editor) =>
    ([node, path]: NodeEntry<TDescendant>) => {
      if (node.type !== ELEMENT_CODE_LINE) {
        return [];
      }

      const names = computer
        .getNamesDefinedBefore([node.id, 0], false)
        .map((n) => n.name);

      const decoration = getVariableRanges(
        getText(editor, path),
        path,
        new Set(names || [])
      ).map((range: Range) => ({
        ...range,
        [DECORATE_CODE_VARIABLE]: true,
      }));
      return decoration;
    },
});
