import { useComputer } from '@decipad/editor-hooks';
import {
  getNotebookIntegrationStore,
  useNotebookWithIdState,
} from '@decipad/notebook-state';
import { useNotebookRoute } from '@decipad/routing';
import { ToolCall } from 'ai';
import { useCallback } from 'react';
import { createFormulaEditor } from '../DataMode';
import { assert, timeout } from '@decipad/utils';
import { useNavigate } from 'react-router-dom';
import { Result } from '@decipad/remote-computer';
import { all } from '@decipad/generator-utils';
import { useOnBeforeCreateIntegration } from 'libs/editor-integrations/src/hooks/useOnBeforeCreateIntegration';
import { Glowing } from 'glowing';
import 'glowing/dist/index.css';

type UseToolCallsReturn = (args: {
  toolCall: ToolCall<string, unknown>;
}) => Promise<any | undefined>;

export const useToolCalls = (): UseToolCallsReturn => {
  const computer = useComputer();
  const controller = useNotebookWithIdState((s) => s.controller);
  const { notebookId } = useNotebookRoute();
  const onBeforeCreate = useOnBeforeCreateIntegration();

  const navigate = useNavigate();

  const glowingColor = {
    colors: ['#A5FE1F', '#CDFB89', '#A5FE1F', '#7DB22D', '#CDFB89', '#A5FE1F'],
  };

  return useCallback(
    async ({ toolCall }) => {
      console.info('🚀 ~ onToolCall ~ toolCall.toolName:', toolCall);

      switch (toolCall.toolName) {
        case 'getData': {
          assert(controller != null);
          const main = document.querySelector('main');

          const glow = new Glowing(main!, glowingColor);

          glow.show();

          let integration = getNotebookIntegrationStore(notebookId).getState();
          const onStartPromise = integration.onStart(
            notebookId,
            computer,
            { type: 'datalake', query: toolCall.args.query },
            createFormulaEditor(computer)
          );

          console.log(
            '🚀 ~ onToolCall ~ toolCall.args.query:',
            toolCall.args.query
          );

          // get the updated type to "set"
          integration = getNotebookIntegrationStore(notebookId).getState();
          assert(integration.type === 'set', 'Integration is not set');

          navigate(`data-tab/create`);

          const { varName } = toolCall.args as { varName: string };
          integration.onSetName(varName);

          try {
            await onStartPromise;

            await timeout(500);
            const result = computer.getBlockIdResult$.get(
              integration.id
            )?.result;

            assert(result != null, 'Result is not set');

            const tableResult = result as Result.Result<'table'>;

            const values = await Promise.all(
              tableResult.value.map((v) => all(v(0, 3)))
            );

            const value = values.map((v) => v.join(', ')).join('\n');

            const stringResult = `
                      Here's a sample of 3 rows of the table for your context. Don't need to display this in your reply.
                      The user will see the full table in the data tab.

                      ## Columns
                      Names: ${tableResult.type.columnNames.join(', ')}
                      Types: ${tableResult.type.columnTypes
                        .map((t) => t.kind)
                        .join(', ')}

                      ## Value:
                      ${value}

                      ## Query used:
                      ${toolCall.args.query}
                      `;

            glow.hide();
            return stringResult;
          } catch (error) {
            const result =
              `Error fix the query and call the tool again. Use valid BigQuery SQL syntax. \n` +
              `Error: ${String(error).replace(
                /\[(\d+):(\d+)\]/g,
                (_, p1, p2) => `[${Number(p1) - 21}:${p2}]` // TODO: remove the hardcoded WITH offset. get it from the datalake query builder
              )} \n\n` +
              `Query used:\n\n${toolCall.args.query
                .split('\n')
                .map((line, index) => `${index + 1}: ${line}`)
                .join('\n')}`;

            console.log('🚀 ~ onToolCall ~ result:', result);
            glow.hide();
            return result;
          }
        }

        case 'saveData': {
          const main = document.querySelector('main');
          const glow = new Glowing(main!, glowingColor);
          glow.show();

          const { varName } = toolCall.args as { varName: string };

          if (!controller)
            return `An error occurred while saving data ${varName}`;

          const integration =
            getNotebookIntegrationStore(notebookId).getState();

          integration.onCreate(controller, onBeforeCreate);

          glow.hide();
          return `Data saved to \`${varName}\`!`;
        }
        default:
          return undefined;
      }
    },
    [computer, controller, navigate, notebookId, onBeforeCreate]
  );
};
