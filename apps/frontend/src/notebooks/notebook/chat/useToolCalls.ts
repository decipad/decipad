import { useComputer } from '@decipad/editor-hooks';
import { useNotebookRoute } from '@decipad/routing';
import { ToolCall } from 'ai';
import { useCallback } from 'react';
import 'glowing/dist/index.css';
import {
  useGetNotebookMetaQuery,
  useUpsertWorkspaceQueryMutation,
} from '@decipad/graphql-client';
import { getVariablesFromComputer } from '@decipad/computer-utils';
import { applyToTemplate } from '@decipad/notebook-tabs';

export type UseToolCallsReturn = (args: {
  // TODO: this should be consolidated big time.
  toolCall:
    | ToolCall<'runQuery', { query: string }>
    | ToolCall<
        'saveKPIQuery',
        {
          query: string;
          name: string;
          targetQuery: string;
          granularity: string;
          description: string;
        }
      >;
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
  const { notebookId } = useNotebookRoute();

  const [{ data: notebookMetaData }] = useGetNotebookMetaQuery({
    variables: { id: notebookId },
  });

  const [, upsertWorkspaceQuery] = useUpsertWorkspaceQueryMutation();

  const workspaceId = notebookMetaData?.getPadById?.workspace?.id;

  return useCallback(
    async ({ toolCall }) => {
      console.info('🚀 ~ onToolCall ~ toolCall.toolName:', toolCall);
      if (!workspaceId) return 'Workspace ID is required';

      switch (toolCall.toolName) {
        case 'runQuery': {
          console.info('🚀 ~ onToolCall ~ toolCall.toolName:', toolCall);
          const { query } = toolCall.args;

          try {
            const variables = getVariablesFromComputer(computer);
            const appliedQuery = applyToTemplate(query, variables);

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
                if (res.error) {
                  throw new Error(res.error);
                }

                //
                if (res.statusCode) {
                  throw new Error(res.message);
                }
                return res.result;
              });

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
        case 'saveKPIQuery': {
          const res = await upsertWorkspaceQuery({
            workspaceId,
            queryInput: {
              query: toolCall.args.query,
              description: toolCall.args.description,
              granularity: toolCall.args.granularity.toUpperCase() as any,
              name: toolCall.args.name,
              targetQuery: toolCall.args.targetQuery,
            },
          });

          if (res.data != null) {
            return `KPI Name: ${res.data.upsertWorkspaceQuery?.name}`;
          } else {
            return `Error creating KPI: ${res.error?.message}`;
          }
        }
        default:
          return undefined;
      }
    },
    [computer, workspaceId]
  );
};
