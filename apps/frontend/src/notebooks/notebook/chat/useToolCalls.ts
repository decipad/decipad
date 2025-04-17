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
import { deserializeMd } from '@udecode/plate-serializer-md';
import { format } from 'sql-formatter';

import {
  // CodeLineV2Element,
  // ELEMENT_CODE_LINE_V2,
  // ELEMENT_CODE_LINE_V2_CODE,
  ELEMENT_METRIC,
  ELEMENT_PLOT,
  // ELEMENT_STRUCTURED_VARNAME,
  FIRST_TAB_INDEX,
  MetricElement,
  MyElement,
  PlotElement,
} from '@decipad/editor-types';
import { nanoid } from 'nanoid';
import { getNodeString } from '@udecode/plate-common';

export type UseToolCallsReturn = (args: {
  // TODO: this should be consolidated big time.
  toolCall:
    | ToolCall<'getTableSchema', { query: string; varName: string }>
    | ToolCall<'getData', { varName: string; query: string }>
    | ToolCall<'saveData', { varName: string }>
    | ToolCall<'appendText', { markdownText: string }>
    | ToolCall<'appendCalculation', { varName: string; code: string }>
    | ToolCall<
        'appendChart',
        {
          sourceVarName: string;
          xColumnName: string;
          yColumnNames: Array<string>;
          chartType: 'line' | 'bar' | 'arc';
          title: string;
        }
      >
    | ToolCall<'editSelectedText', { text: string }>
    | ToolCall<
        'appendMetric',
        {
          tableColumn: string;
          caption: string;
          aggregation:
            | 'number:sum'
            | 'number:max'
            | 'number:min'
            | 'number:median'
            | 'number:average'
            | 'number:count-unique';
        }
      >;
}) => Promise<unknown | undefined>;

const glowingColor = {
  colors: ['#A5FE1F', '#CDFB89', '#A5FE1F', '#7DB22D', '#CDFB89', '#A5FE1F'],
};

export const useToolCalls = (): UseToolCallsReturn => {
  const computer = useComputer();
  const [controller, aiContext] = useNotebookWithIdState(
    (s) => [s.controller, s.aiContext] as const
  );
  const { notebookId } = useNotebookRoute();
  const onBeforeCreate = useOnBeforeCreateIntegration();

  const navigate = useNavigate();

  return useCallback(
    async ({ toolCall }) => {
      console.info('🚀 ~ onToolCall ~ toolCall.toolName:', toolCall);
      const main = document.querySelector('main');

      switch (toolCall.toolName) {
        case 'getData': {
          assert(controller != null);

          const glow = new Glowing(main!, glowingColor);

          glow.show();

          let integration = getNotebookIntegrationStore(notebookId).getState();
          const onStartPromise = integration.onStart(
            notebookId,
            computer,
            {
              type: 'datalake',
              query: format(toolCall.args.query, { language: 'bigquery' }),
            },
            createFormulaEditor(computer)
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

            integration.onCreate(controller, onBeforeCreate);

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

            glow.hide();
            return result;
          }
        }

        case 'saveData': {
          const glow = new Glowing(main!, glowingColor);
          glow.show();

          const { varName } = toolCall.args;

          if (!controller)
            return `An error occurred while saving data ${varName}`;

          const integration =
            getNotebookIntegrationStore(notebookId).getState();

          integration.onCreate(controller, onBeforeCreate);

          setTimeout(() => glow.remove(), 1500);

          return `Data saved to \`${varName}\`!`;
        }
        case 'appendText': {
          // TODO: might not always be this editor.
          const editor = controller?.getTabEditorAt(0)!;

          const tree = deserializeMd(
            editor,
            toolCall.args.markdownText
          ) as MyElement[];

          if (!Array.isArray(tree)) {
            throw new Error('Expected tree to be array');
          }

          const mappedElements = tree.map((e) => ({ ...e, id: nanoid() }));
          mappedElements.forEach(editor.insertNode);

          setTimeout(
            () =>
              mappedElements.forEach((e) => {
                const glowing = new Glowing(
                  document.querySelector(`[data-element-id="${e.id}"]`)!,
                  glowingColor
                );
                glowing.show();
                setTimeout(() => glowing.remove(), 1500);
              }),
            3000
          );

          return 'Text appended';
        }
        // case 'appendCalculation': {
        //   // TODO: might not always be this editor.
        //   const editor = controller?.getTabEditorAt(0)!;

        //   const codeLine: CodeLineV2Element = {
        //     id: nanoid(),
        //     type: ELEMENT_CODE_LINE_V2,
        //     children: [
        //       {
        //         id: nanoid(),
        //         type: ELEMENT_STRUCTURED_VARNAME,
        //         children: [{ text: toolCall.args.varName }],
        //       },
        //       {
        //         id: nanoid(),
        //         type: ELEMENT_CODE_LINE_V2_CODE,
        //         children: [{ text: toolCall.args.code }],
        //       },
        //     ],
        //   };

        //   editor.insertNode(codeLine);

        //   const glowing = new Glowing(
        //     document.querySelector(`[data-element-id="${codeLine.id}"]`)!,
        //     glowingColor
        //   );
        //   glowing.show();
        //   setTimeout(() => glowing.remove(), 1500);

        //   return 'Calculations appended';
        // }
        case 'appendChart': {
          const plotElement: PlotElement = {
            id: nanoid(),
            type: ELEMENT_PLOT,

            sourceVarName: toolCall.args.sourceVarName,
            xColumnName: toolCall.args.xColumnName,
            yColumnNames: toolCall.args.yColumnNames,
            markType: toolCall.args.chartType,
            title: toolCall.args.title,

            schema: 'jun-2024',
            arcVariant: 'simple',
            barVariant: 'stacked',
            flipTable: false,
            grid: true,
            groupByX: false,
            lineVariant: 'simple',
            mirrorYAxis: false,
            orientation: 'horizontal',
            showDataLabel: true,
            startFromZero: true,
            yColumnChartTypes: [],

            children: [{ text: '' }],
          };

          const editor = controller?.getTabEditorAt(0)!;
          editor.insertNode(plotElement);

          const glowing = new Glowing(
            document.querySelector(`[data-element-id="${plotElement.id}"]`)!,
            glowingColor
          );
          glowing.show();
          setTimeout(() => glowing.remove(), 1000);

          return 'Chart appended';
        }
        case 'editSelectedText': {
          const id = aiContext.get('selected-block');
          if (id == null) {
            return undefined;
          }

          const entry = controller?.getEntryFromId(id);

          if (entry == null) {
            console.info('🚀 ~ entry:', entry);
            return undefined;
          }

          const [node, path] = entry;

          controller?.apply({
            type: 'remove_text',
            text: getNodeString(node),
            offset: 0,
            path: [...path, 0],
          });

          controller?.apply({
            type: 'insert_text',
            text: toolCall.args.text,
            offset: 0,
            path: [...path, 0],
          });

          const glowing = new Glowing(
            document.querySelector(`[data-element-id="${id}"]`)!,
            glowingColor
          );
          glowing.show();
          setTimeout(() => glowing.remove(), 1500);

          return 'Text changed';
        }
        case 'appendMetric': {
          const blockId = computer.getVarBlockId(toolCall.args.tableColumn);
          if (blockId == null) {
            return 'This table column does not exist';
          }

          const metric: MetricElement = {
            id: nanoid(),
            type: ELEMENT_METRIC,
            children: [{ text: '' }],

            aggregation: toolCall.args.aggregation,
            blockId,

            caption: toolCall.args.caption,
            comparisonBlockId: '',
            comparisonDescription: '',
          };

          controller?.apply({
            type: 'insert_node',
            path: [FIRST_TAB_INDEX, 0],
            node: metric,
          });

          return 'Metric appended';
        }
        default:
          return undefined;
      }
    },
    [computer, controller, navigate, notebookId, onBeforeCreate, aiContext]
  );
};
