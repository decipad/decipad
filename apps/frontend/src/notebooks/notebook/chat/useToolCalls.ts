import { useComputer } from '@decipad/editor-hooks';
import { useNotebookWithIdState } from '@decipad/notebook-state';
import { useNotebookRoute } from '@decipad/routing';
import { ToolCall } from 'ai';
import { useCallback } from 'react';
import { useOnBeforeCreateIntegration } from 'libs/editor-integrations/src/hooks/useOnBeforeCreateIntegration';
import 'glowing/dist/index.css';
import { useGetNotebookMetaQuery } from '@decipad/graphql-client';
import { getVariablesFromComputer } from '@decipad/computer-utils';
import { applyToTemplate } from '@decipad/notebook-tabs';

export type UseToolCallsReturn = (args: {
  // TODO: this should be consolidated big time.
  toolCall: ToolCall<'runQuery', { query: string }>;
  // | ToolCall<
  //     'getData',
  //     { varName: string; query: string; description: string }
  //   >
  // | ToolCall<'saveData', { varName: string }>
  // | ToolCall<'addQueryToNotebook', { query: string }>
  // | ToolCall<'appendDataNarrative', { markdownText: string }>
  // | ToolCall<
  //     'appendChart',
  //     {
  //       sourceVarName: string;
  //       xColumnName: string;
  //       yColumnNames: Array<string>;
  //       chartType: 'line' | 'bar' | 'arc';
  //       title: string;
  //     }
  //   >
  // | ToolCall<'editSelectedText', { text: string }>
  // | ToolCall<
  //     'appendMetric',
  //     {
  //       tableColumn: string;
  //       caption: string;
  //       aggregation:
  //         | 'number:sum'
  //         | 'number:max'
  //         | 'number:min'
  //         | 'number:median'
  //         | 'number:average'
  //         | 'number:count-unique';
  //     }
  //   >
}) => Promise<unknown | undefined>;

// const glowingOptions = {
//   colors: ['#A5FE1F', '#CDFB89', '#A5FE1F', '#7DB22D', '#CDFB89', '#A5FE1F'],
//   timeout: 1000,
// };

export const useToolCalls = (): UseToolCallsReturn => {
  const computer = useComputer();
  const [controller, aiContext] = useNotebookWithIdState(
    (s) => [s.controller, s.aiContext] as const
  );
  const { notebookId } = useNotebookRoute();
  const onBeforeCreate = useOnBeforeCreateIntegration();

  const [{ data: notebookMetaData }] = useGetNotebookMetaQuery({
    variables: { id: notebookId },
  });

  const workspaceId = notebookMetaData?.getPadById?.workspace?.id;

  return useCallback(
    async ({ toolCall }) => {
      console.info('🚀 ~ onToolCall ~ toolCall.toolName:', toolCall);
      // const main = document.querySelector('main');
      if (!workspaceId) return 'Workspace ID is required';

      switch (toolCall.toolName) {
        case 'runQuery': {
          const { query } = toolCall.args;

          const variables = getVariablesFromComputer(computer);
          const appliedQuery = applyToTemplate(query, variables);
          // const glow = new Glowing(main!, glowingOptions);
          // glow.show();
          //
          // let integration = getNotebookIntegrationStore(notebookId).getState();
          // const onStartPromise = integration.onStart(
          //   notebookId,
          //   computer,
          //   {
          //     type: 'datalake',
          //     query: format(toolCall.args.query, { language: 'bigquery' }),
          //   },
          //   createFormulaEditor(computer)
          // );
          //
          // // get the updated type to "set"
          // integration = getNotebookIntegrationStore(notebookId).getState();
          // assert(integration.type === 'set', 'Integration is not set');
          //
          // const { varName, description } = toolCall.args as {
          //   varName: string;
          //   description: string;
          // };
          // integration.onSetName(varName);
          // integration.onSetDescription(description);

          try {
            const result: Record<string, Array<any>> = await fetch(
              '/api/ai/tools',
              {
                method: 'POST',
                body: JSON.stringify({
                  query: appliedQuery,
                  workspaceId,
                }),
              }
            )
              .then((res) => res.json())
              .then((res) => {
                // debugger;
                if (res.error) {
                  throw new Error(res.error);
                }

                //
                if (res.statusCode) {
                  throw new Error(res.message);
                }
                return res.result;
              });

            // console.log('🚀 ~ res:', result);

            const preview = `
              Query executed successfully. Here's a preview of the first 3 columns and rows:

              Columns: ${Object.keys(result).join(', ')}
              Data:
              ${Object.values(result)
                .slice(0, 10)
                .map(
                  (row, i) =>
                    `Row ${i + 1}: ${row
                      .map((cell) =>
                        cell instanceof Date
                          ? cell.toISOString().split('T')[0]
                          : String(cell)
                      )
                      .join(', ')}`
                )
                .join('\n')}

              The full result is available for further analysis. The query returned ${
                Object.values(result).length
              } rows with ${Object.keys(result).length} columns.
            `;

            return {
              result,
              preview,
            };
          } catch (error: any) {
            console.error('🚀 ~ error:', error);
            return `Error. Fix the query and call the tool again. Use valid BigQuery SQL syntax. Error is ${error?.message}`;
          }
        }

        // case 'saveData': {
        // Re-imlpement
        //
        // const glow = new Glowing(main!, glowingOptions);
        // glow.show();
        //
        // const { varName } = toolCall.args;
        //
        // if (!controller)
        //   return `An error occurred while saving data ${varName}`;
        //
        // const integration =
        //   getNotebookIntegrationStore(notebookId).getState();
        //
        // integration.onCreate(controller, onBeforeCreate);
        //
        // return `Data saved to \`${varName}\`!`;
        // }
        // case 'appendDataNarrative': {
        //   // TODO: might not always be this editor.
        //   const editor = controller?.getTabEditorAt(0)!;
        //
        //   const tree = deserializeMd(
        //     editor,
        //     toolCall.args.markdownText
        //   ) as MyElement[];
        //
        //   if (!Array.isArray(tree)) {
        //     throw new Error('Expected tree to be array');
        //   }

        // // Extract first 3 columns and rows for a preview
        // const previewColumns = result.columnNames.slice(0, 3);
        // const previewRows = result.value
        //   .slice(0, 3)
        //   .map((row) => row.slice(0, 3));

        // // Format as a readable preview
        // const preview = `
        //   Query executed successfully. Here's a preview of the first 3 columns and rows:
        // setTimeout(
        //   () =>
        //     mappedElements.forEach((e) => {
        //       const glowing = new Glowing(
        //         document.querySelector(`[data-element-id="${e.id}"]`)!,
        //         glowingOptions
        //       );
        //       glowing.show();
        //     }),
        //   100
        // );

        //   Columns: ${previewColumns.join(', ')}
        //   Data:
        //   ${previewRows
        //     .map(
        //       (row, i) =>
        //         `Row ${i + 1}: ${row
        //           .map((cell) =>
        //             cell instanceof Date
        //               ? cell.toISOString().split('T')[0]
        //               : String(cell)
        //           )
        //           .join(', ')}`
        //     )
        //     .join('\n')}

        //   The full result is available for further analysis. The query returned ${
        //     result.value.length
        //   } rows with ${result.columnNames.length} columns.
        // `;

        // return {
        //   ...result,
        //   // preview,
        // };
        // }
        // case 'getData': {
        //   assert(controller != null);

        //   const glow = new Glowing(main!, glowingColor);

        //   glow.show();

        //   let integration = getNotebookIntegrationStore(notebookId).getState();
        //   const onStartPromise = integration.onStart(
        //     notebookId,
        //     computer,
        //     {
        //       type: 'datalake',
        //       query: format(toolCall.args.query, { language: 'bigquery' }),
        //     },
        //     createFormulaEditor(computer)
        //   );

        //   // get the updated type to "set"
        //   integration = getNotebookIntegrationStore(notebookId).getState();
        //   assert(integration.type === 'set', 'Integration is not set');

        //   const { varName, description } = toolCall.args as {
        //     varName: string;
        //     description: string;
        //   };
        //   integration.onSetName(varName);
        //   integration.onSetDescription(description);
        // const glowing = new Glowing(
        //   document.querySelector(`[data-element-id="${plotElement.id}"]`)!,
        //   glowingOptions
        // );
        // glowing.show();

        //   try {
        //     await onStartPromise;

        //     await timeout(500);
        //     const result = computer.getBlockIdResult$.get(
        //       integration.id
        //     )?.result;

        //     assert(result != null, 'Result is not set');

        //     const tableResult = result as Result.Result<'table'>;

        //     const values = await Promise.all(
        //       tableResult.value.map((v) => all(v(0, 3)))
        //     );

        //     const value = values.map((v) => v.join(', ')).join('\n');

        //     const stringResult = `
        //               Here's a sample of 3 rows of the table for your context. Don't need to display this in your reply.
        //               The user will see the full table in the data tab.
        // const glowing = new Glowing(
        //   document.querySelector(`[data-element-id="${id}"]`)!,
        //   glowingOptions
        // );
        // glowing.show();

        //               ## Columns
        //               Names: ${tableResult.type.columnNames.join(', ')}
        //               Types: ${tableResult.type.columnTypes
        //                 .map((t) => t.kind)
        //                 .join(', ')}

        //               ## Value:
        //               ${value}

        //               ## Query used:
        //               ${toolCall.args.query}
        //               `;

        //     integration.onCreate(controller, onBeforeCreate);

        //     glow.hide();
        //     return stringResult;
        //   } catch (error) {
        //     const result =
        //       `Error fix the query and call the tool again. Use valid BigQuery SQL syntax. \n` +
        //       `Error: ${String(error).replace(
        //         /\[(\d+):(\d+)\]/g,
        //         (_, p1, p2) => `[${Number(p1) - 21}:${p2}]` // TODO: remove the hardcoded WITH offset. get it from the datalake query builder
        //       )} \n\n` +
        //       `Query used:\n\n${toolCall.args.query
        //         .split('\n')
        //         .map((line, index) => `${index + 1}: ${line}`)
        //         .join('\n')}`;

        //     glow.hide();
        //     return result;
        //   }
        // }

        // case 'addQueryToNotebook': {
        //   return 'Query added';
        // }

        // case 'saveData': {
        //   const glow = new Glowing(main!, glowingColor);
        //   glow.show();

        //   const { varName } = toolCall.args;

        //   if (!controller)
        //     return `An error occurred while saving data ${varName}`;

        //   const integration =
        //     getNotebookIntegrationStore(notebookId).getState();

        //   integration.onCreate(controller, onBeforeCreate);

        //   setTimeout(() => glow.remove(), 1500);

        //   return `Data saved to \`${varName}\`!`;
        // }
        // case 'appendDataNarrative': {
        //   // TODO: might not always be this editor.
        //   const editor = controller?.getTabEditorAt(0)!;

        //   const tree = deserializeMd(
        //     editor,
        //     toolCall.args.markdownText
        //   ) as MyElement[];

        //   if (!Array.isArray(tree)) {
        //     throw new Error('Expected tree to be array');
        //   }

        //   const mappedElements = tree.map((e) => ({ ...e, id: nanoid() }));
        //   mappedElements.forEach(editor.insertNode);

        //   setTimeout(
        //     () =>
        //       mappedElements.forEach((e) => {
        //         const glowing = new Glowing(
        //           document.querySelector(`[data-element-id="${e.id}"]`)!,
        //           glowingColor
        //         );
        //         glowing.show();
        //         setTimeout(() => glowing.remove(), 1500);
        //       }),
        //     3000
        //   );

        //   return 'Text appended';
        // }
        // case 'appendChart': {
        //   const plotElement: PlotElement = {
        //     id: nanoid(),
        //     type: ELEMENT_PLOT,

        //     sourceVarName: toolCall.args.sourceVarName,
        //     xColumnName: toolCall.args.xColumnName,
        //     yColumnNames: toolCall.args.yColumnNames,
        //     markType: toolCall.args.chartType,
        //     title: toolCall.args.title,

        //     schema: 'jun-2024',
        //     arcVariant: 'simple',
        //     barVariant: 'stacked',
        //     flipTable: false,
        //     grid: true,
        //     groupByX: false,
        //     lineVariant: 'simple',
        //     mirrorYAxis: false,
        //     orientation: 'horizontal',
        //     showDataLabel: true,
        //     startFromZero: true,
        //     yColumnChartTypes: [],

        //     children: [{ text: '' }],
        //   };

        //   const editor = controller?.getTabEditorAt(0)!;
        //   editor.insertNode(plotElement);

        //   const glowing = new Glowing(
        //     document.querySelector(`[data-element-id="${plotElement.id}"]`)!,
        //     glowingColor
        //   );
        //   glowing.show();
        //   setTimeout(() => glowing.remove(), 1000);

        //   return 'Chart appended';
        // }
        // case 'editSelectedText': {
        //   const id = aiContext.get('selected-block');
        //   if (id == null) {
        //     return undefined;
        //   }

        //   const entry = controller?.getEntryFromId(id);

        //   if (entry == null) {
        //     console.info('🚀 ~ entry:', entry);
        //     return undefined;
        //   }

        //   const [node, path] = entry;

        //   controller?.apply({
        //     type: 'remove_text',
        //     text: getNodeString(node),
        //     offset: 0,
        //     path: [...path, 0],
        //   });

        //   controller?.apply({
        //     type: 'insert_text',
        //     text: toolCall.args.text,
        //     offset: 0,
        //     path: [...path, 0],
        //   });

        //   const glowing = new Glowing(
        //     document.querySelector(`[data-element-id="${id}"]`)!,
        //     glowingColor
        //   );
        //   glowing.show();
        //   setTimeout(() => glowing.remove(), 1500);

        //   return 'Text changed';
        // }
        // case 'appendMetric': {
        //   const blockId = computer.getVarBlockId(toolCall.args.tableColumn);
        //   if (blockId == null) {
        //     return 'This table column does not exist';
        //   }

        //   const metric: MetricElement = {
        //     id: nanoid(),
        //     type: ELEMENT_METRIC,
        //     children: [{ text: '' }],

        //     aggregation: toolCall.args.aggregation,
        //     blockId,

        //     caption: toolCall.args.caption,
        //     comparisonBlockId: '',
        //     comparisonDescription: '',
        //   };

        //   controller?.apply({
        //     type: 'insert_node',
        //     path: [FIRST_TAB_INDEX, 0],
        //     node: metric,
        //   });

        //   return 'Metric appended';
        // }
        default:
          return undefined;
      }
    },
    [computer, controller, notebookId, onBeforeCreate, aiContext]
  );
};

// const fakeRunQuery = async (query: string) => {
//   // Simulate query execution by returning structured data with a delay
//   await new Promise((resolve) => {
//     setTimeout(resolve, 1500);
//   }); // Fake a 1.5 second delay

//   return {
//     type: 'table',
//     columnNames: ['customer_id', 'purchase_date', 'total_amount'],
//     columnTypes: [{ kind: 'string' }, { kind: 'date' }, { kind: 'number' }],
//     value: [
//       ['C1093', new Date('2023-05-12'), 245.67],
//       ['C2847', new Date('2023-05-13'), 89.99],
//       ['C1156', new Date('2023-05-13'), 532.4],
//     ],
//     query,
//   };
// };
