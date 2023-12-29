import { useEffect, useRef } from 'react';
import { getNodeString } from '@udecode/plate-common';
import { DataViewElement } from '@decipad/editor-types';
import {
  type ProgramBlock,
  type Result,
  astNode,
  serializeType,
  deserializeType,
  buildType,
} from '@decipad/computer';
import { DataGroup, SmartRowColumn } from '../types';
import { useComputer } from '@decipad/react-contexts';
import { dequal } from '@decipad/utils';
import { all } from '@decipad/generator-utils';

export interface UsePushDataViewToComputerOptions {
  element: DataViewElement;
  groups: DataGroup[] | undefined;
  tableName?: string;
}

export const usePushDataViewToComputer = ({
  element,
  groups,
  tableName,
}: UsePushDataViewToComputerOptions): void => {
  const computer = useComputer();
  const lastPushed = useRef(groups);

  useEffect(() => {
    let canceled = false;
    if (groups && tableName) {
      if (dequal(groups, lastPushed.current)) {
        // IMPORTANT: keeps the computer from triggering a data view change and cycle
        return;
      }
      lastPushed.current = groups;
      (async () => {
        const blockId = element.id;
        // send the result to the computer
        const dataViewName = getNodeString(element.children[0].children[0]);
        console.log('groups', groups);

        const externalDatas = [] as [string, Result.Result][];
        const programBlocks: ProgramBlock[] = [
          // Table = {}
          {
            type: 'identified-block',
            id: blockId,
            block: {
              id: blockId,
              type: 'block',
              args: [astNode('table', astNode('tabledef', dataViewName))],
            },
            definesVariable: dataViewName,
          },
        ];
        let index = -1;
        const columns: SmartRowColumn[] = groups
          .map((g) => g.column)
          .filter(Boolean) as SmartRowColumn[];
        for (const { type: colType, name: colName } of columns) {
          index += 1;
          const dataRef = `${blockId}--${index}`;

          // Table.Column = {Data}
          programBlocks.push({
            type: 'identified-block',
            id: dataRef,
            block: {
              id: dataRef,
              type: 'block',
              args: [
                astNode(
                  'table-column-assign',
                  astNode('tablepartialdef', dataViewName),
                  astNode('coldef', colName),
                  astNode('externalref', dataRef)
                ),
              ],
            },
            definesTableColumn: [dataViewName, colName],
          });

          const values = columns[index]?.value?.values();
          // eslint-disable-next-line no-await-in-loop
          const data = values ? ((await all(values)) as Result.OneResult) : [];
          if (!canceled) {
            externalDatas.push([
              dataRef,
              {
                type: serializeType(
                  buildType.column(
                    deserializeType(colType),
                    dataViewName,
                    index
                  )
                ),
                // eslint-disable-next-line no-await-in-loop
                value: data,
              },
            ]);
          }
        }

        computer.pushExternalDataUpdate(blockId, externalDatas);
        computer.pushExtraProgramBlocks(blockId, programBlocks);
      })();
    }

    return () => {
      canceled = true;
    };
  }, [computer, element.children, element.id, groups, tableName]);
};
