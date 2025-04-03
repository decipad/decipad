import type { Computer } from '@decipad/computer-interfaces';
import type { EditorController } from '../EditorController';
import { formatResultPreview } from '@decipad/format';
import { verbalizeDoc } from '@decipad/doc-verbalizer';
import { ELEMENT_PARAGRAPH } from '@udecode/plate-paragraph';
import {
  ELEMENT_CAPTION,
  ELEMENT_H2,
  ELEMENT_H3,
  ELEMENT_LI,
  ELEMENT_OL,
  ELEMENT_TITLE,
  ELEMENT_UL,
} from '@decipad/editor-types';
import { Result } from '@decipad/language-interfaces';
import { all } from '@decipad/generator-utils';

export const formatComplexResults = (
  result: Result.Result,
  columnLimit: number = 10,
): Promise<string> => {
  const loop = async (
    acc: Array<string>,
    res: Result.Result,
  ): Promise<Array<string>> => {
    switch (res.type.kind) {
      case 'string':
      case 'number':
      case 'boolean':
        return [...acc, formatResultPreview(res, { quoteStrings: true })];
      case 'column':
        const columnResult = res as Result.Result<'column'>;
        const values = await all(columnResult.value(0, columnLimit)).then((r) =>
          r
            .map((v) =>
              formatResultPreview({
                type: columnResult.type.cellType,
                value: v,
              }),
            )
            .join(','),
        );
        return [...acc, `[${values}]`];
      case 'table':
        const tableResult = res as Result.Result<'table'>;
        const stringColumns = await Promise.all(
          tableResult.value.map(
            async (v, i) =>
              `${tableResult.type.columnNames[i]} = [${await all(
                v(0, columnLimit),
              ).then((r) =>
                r
                  .map((v) =>
                    formatResultPreview({
                      type: tableResult.type.columnTypes[i],
                      value: v,
                    }),
                  )
                  .join(','),
              )}]`,
          ),
        );

        return [
          ...acc,
          `{
${stringColumns.join('\n')}
}`,
        ];
      default:
        return [...acc, res.type.kind];
    }
  };

  return loop([], result).then((v) => v.join('\n'));
};

export type Serializer = {
  getVariables: () => Promise<Array<string>>;
  getTextBlocks: () => Array<string>;
  getFullDoc: () => Array<string>;
};

export const createSerializer = (
  computer: Computer,
  controller: EditorController,
): Serializer => {
  return {
    async getVariables() {
      const variables = computer.results$.get();
      const stringResults = await Promise.all(
        Object.entries(variables.blockResults).map(
          async ([blockId, result]) => {
            const varName = computer.getSymbolDefinedInBlock(blockId);
            if (varName == null || result.result == null) {
              return undefined;
            }

            return `${varName} = ${await formatComplexResults(result.result)}`;
          },
        ),
      );

      return stringResults.filter((r): r is string => r != null);
    },
    getTextBlocks() {
      return verbalizeDoc(
        controller,
        computer,
        new Set([
          ELEMENT_PARAGRAPH,
          ELEMENT_TITLE,
          ELEMENT_CAPTION,
          ELEMENT_H2,
          ELEMENT_H3,
          ELEMENT_LI,
          ELEMENT_UL,
          ELEMENT_OL,
        ]),
      ).verbalized.map((v) => v.verbalized);
    },
    getFullDoc() {
      return verbalizeDoc(controller, computer).verbalized.map(
        (v) => v.verbalized,
      );
    },
  };
};
