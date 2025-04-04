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

export type Serializer = {
  getVariables: () => Promise<Array<string>>;
  getTextBlocks: () => Array<string>;
  getFullDoc: () => Array<string>;
};

const deciCodeBlock = (code: string) => `\`\`\`deci\n${code}\n\`\`\``;

export const createSerializer = (
  computer: Computer,
  controller: EditorController
): Serializer => {
  return {
    async getVariables() {
      const variables = computer.results$.get();
      const results = await Promise.all(
        Object.entries(variables.blockResults).map(
          async ([blockId, result]) => {
            try {
              const varName = computer.getSymbolDefinedInBlock(blockId);
              if (varName == null || result.result == null) {
                return undefined;
              }

              // Handle table results
              if (result.result.type.kind === 'table') {
                const tableResult = result.result as Result.Result<'table'>;
                const { columnNames, rowCount } = tableResult.type;

                // Get all rows for each column
                const columnValues = await Promise.all(
                  tableResult.value.map(async (column, colIndex) => {
                    const rows: string[] = [];
                    for await (const row of column(0, 24)) {
                      if (row != null) {
                        try {
                          rows.push(
                            formatResultPreview({
                              type: tableResult.type.columnTypes[colIndex],
                              value: row,
                            })
                          );
                        } catch (formatError) {
                          // If we can't format the value, just use its string representation
                          rows.push(String(row));
                        }
                      }
                    }
                    return rows;
                  })
                );

                const displayedRows = columnValues[0]?.length || 0;
                const totalRows = rowCount ?? 'unknown';

                // Create markdown table
                const markdownTable = [
                  // Headers
                  `| ${columnNames.join(' | ')} |`,
                  // Separator
                  `| ${columnNames.map(() => '---').join(' | ')} |`,
                  // Rows
                  ...Array.from({ length: displayedRows }, (_, rowIndex) => {
                    const row = columnValues
                      .map((col) => col[rowIndex] || '')
                      .join(' | ');
                    return `| ${row} |`;
                  }),
                ].join('\n');

                return `${varName} =\n${markdownTable}\n*Showing ${displayedRows} of ${totalRows} rows in ${varName}*`;
              }

              // Handle other types of results
              try {
                if (result.result.type.kind === 'date') {
                  return deciCodeBlock(
                    `${varName} = date(${formatResultPreview(result.result)})`
                  );
                }

                return deciCodeBlock(
                  `${varName} = ${formatResultPreview(result.result, {
                    quoteStrings: true,
                  })}`
                );
              } catch (formatError) {
                // If we can't format the result, just use its string representation
                return deciCodeBlock(
                  `${varName} = ${String(result.result.value)}`
                );
              }
            } catch (error) {
              const varName = computer.getSymbolDefinedInBlock(blockId);
              console.error(
                `Error processing variable ${varName} blockId: ${blockId}:`,
                error
              );
              return `Error processing variable ${varName} = ${error}:`;
            }
          }
        )
      );
      return results.filter((v): v is string => v != null);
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
        ])
      ).verbalized.map((v) => v.verbalized);
    },
    getFullDoc() {
      return verbalizeDoc(controller, computer).verbalized.map(
        (v) => v.verbalized
      );
    },
  };
};
