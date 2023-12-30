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
import { DataGroup } from '../types';
import { useComputer } from '@decipad/react-contexts';
import { dequal } from '@decipad/utils';
import { useGroupsToColumns } from './useGroupsToColumns';

export interface UsePushDataViewToComputerOptions {
  element: DataViewElement;
  groups: DataGroup[] | undefined;
  tableName?: string;
}

export const usePushDataViewToComputer = ({
  element,
  groups = [],
  tableName,
}: UsePushDataViewToComputerOptions): void => {
  const computer = useComputer();
  const lastPushed = useRef(groups);
  const columns = useGroupsToColumns(groups);

  console.log('usePushDataViewToComputer', groups);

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
        for (const { type: colType, name: colName, value } of columns) {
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
                value,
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
