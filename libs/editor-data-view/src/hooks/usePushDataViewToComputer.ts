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
import { AggregationKind, DataGroup } from '../types';
import { useComputer } from '@decipad/react-contexts';
import { dequal } from '@decipad/utils';
import { useGroupsToColumns } from './useGroupsToColumns';

export interface UsePushDataViewToComputerOptions {
  element: DataViewElement;
  groups: DataGroup[] | undefined;
  tableName?: string;
  aggregationTypes: (AggregationKind | undefined)[];
  roundings: Array<string | undefined>;
}

export const usePushDataViewToComputer = ({
  element,
  groups = [],
  tableName,
  aggregationTypes,
  roundings,
}: UsePushDataViewToComputerOptions): void => {
  const computer = useComputer();
  const columns = useGroupsToColumns({
    computer,
    tableName,
    groups,
    aggregationTypes,
    roundings,
  });
  const lastPushed = useRef(columns);

  console.log('columns', columns);

  useEffect(() => {
    if (groups && tableName) {
      if (dequal(columns, lastPushed.current)) {
        // IMPORTANT: keeps the computer from triggering a data view change and cycle
        return;
      }
      lastPushed.current = columns;
      (async () => {
        const blockId = element.id;
        // send the result to the computer
        const dataViewName = getNodeString(element.children[0].children[0]);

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
            isArtificial: true,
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
            isArtificial: true,
          });

          externalDatas.push([
            dataRef,
            {
              type: serializeType(
                buildType.column(deserializeType(colType), dataViewName, index)
              ),
              value,
            },
          ]);
        }

        console.log('pushing external data', externalDatas);
        computer.pushExternalDataUpdate(blockId, externalDatas);
        console.log('pushing program blocks', programBlocks);
        computer.pushExtraProgramBlocks(blockId, programBlocks);
      })();
    }
  }, [columns, computer, element.children, element.id, groups, tableName]);
};
