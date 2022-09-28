import { TRange, getAboveNode, getNodeString } from '@udecode/plate';
import {
  MyDecorate,
  MyElementEntry,
  ELEMENT_CODE_LINE,
  DECORATE_CODE_VARIABLE,
  ELEMENT_TABLE_COLUMN_FORMULA,
  ELEMENT_TABLE,
  TableElement,
  MyNodeEntry,
  MyEditor,
  MyDecorateEntry,
  DECORATE_AUTO_COMPLETE_MENU,
  ELEMENT_SMART_REF,
} from '@decipad/editor-types';
import { Path, Range } from 'slate';
import { parseStatement } from '@decipad/computer';
import { getVariableRanges } from './getVariableRanges';
import type { RangeWithVariableInfo } from './getVariableRanges';
import { getSyntaxErrorRanges } from './getSyntaxErrorRanges';
import { isElementOfType } from './isElementOfType';
import { findWordStart, nextIsWordChar } from './autoComplete';
import { filterDecorate } from './filterDecorate';
import { memoizeDecorate } from './memoizeDecorate';

const isNotExpreRef = (range: RangeWithVariableInfo) => {
  return !range.variableName?.startsWith('exprRef_');
};

export const decorateCode = (elementType: typeof ELEMENT_CODE_LINE | typeof ELEMENT_TABLE_COLUMN_FORMULA ): MyDecorate =>
  filterDecorate(
    memoizeDecorate((editor: MyEditor): MyDecorateEntry => {
      const syntaxErrorDecorations = (
        [, path]: MyElementEntry,
        source: string
      ): TRange[] => {
        const { error } = parseStatement(source);
        return getSyntaxErrorRanges(path, error);
      };

      const variableDecorations = (
        nodeId: string,
        [, path]: MyNodeEntry,
        source: string[]
      ): Range[] => {
          //const ranges = [];
          return source.flatMap((s, i) => {
            const ranges = getVariableRanges(s, [...path, i], nodeId).map((range) => ({
              ...range,
              [DECORATE_CODE_VARIABLE]: true,
            }))
            .filter(isNotExpreRef);
            return ranges;
          })
    };


      const autoCompleteMenuDecoration = (
        [, path]: MyNodeEntry,
        source: string
      ): Range[] => {
        const { selection } = editor;

        if (
          // Slate seems to have an issue with decorators on empty lines so we're skipping them.
          source.length > 0 &&
          selection?.focus?.path &&
          Path.isCommon(path, selection.focus.path) &&
          !nextIsWordChar(editor, selection.focus)
        ) {
          const { start } = findWordStart(editor, selection.focus);

          const r = [
            {
              anchor: start,
              focus: start,
              [DECORATE_AUTO_COMPLETE_MENU]: true,
            },
          ];
          return r;
        }
        return [];
      };

      const decorate = (entry: MyElementEntry): Range[] => {
        const [node, path] = entry;
        if (node.type !== elementType) {
          return [];
        }
        let nodeId = node.id as string;
        if (node.type === ELEMENT_TABLE_COLUMN_FORMULA) {
          const table = getAboveNode<TableElement>(editor, {
            at: path,
            match: (n) => isElementOfType(n, ELEMENT_TABLE),
          });
          if (table) {
            nodeId = table[0].id;
          }
        }

        const sourceString = getNodeString(node);
        const sourceStrings = node.children.map(c => isElementOfType(c, ELEMENT_SMART_REF) ? '' : getNodeString(c));

        //const sourceString = node.children.reduce((acc: string, child) => isElementOfType(child, ELEMENT_SMART_REF) ? acc : acc + getNodeString(child), '')
        const decorations: TRange[] = [
          ...syntaxErrorDecorations(entry, sourceString),
          ...variableDecorations(nodeId, entry, sourceStrings),
          ...autoCompleteMenuDecoration(entry, sourceString),
        ];

        return decorations;
      };

      return decorate as MyDecorateEntry;
    }),
    ([node]) => node.type === elementType
  );
