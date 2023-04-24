import React from 'react';
import './FormulaList.scss';

import { useComputer } from '@decipad/react-contexts';
import { useDelayedValue } from '@decipad/react-utils';
import { Icons } from '../../Icons';
import { formatResultPreview } from '@decipad/format';
import { CodeResult } from '@decipad/ui';

function Variable({ blockId, onDragStart, onDragEnd }: any) {
  const computer = useComputer();
  const undebouncedResult = computer.getBlockIdResult$.use(blockId);
  // const undebouncedResult = computer.results$.use();

  const result = useDelayedValue(
    undebouncedResult,
    undebouncedResult?.result == null
  );

  if (!result?.result) {
    return null;
  }
  const asText = formatResultPreview(result.result);

  return (
    <div
      className="flex flex-row items-center gap-3"
      draggable
      onDragStart={onDragStart({
        blockId,
        asText,
        computer,
        result: result.result,
      })}
      onDragEnd={onDragEnd}
    >
      <p className="text-sm">
        <span className="formula font-medium" draggable="true">
          <CodeResult {...result.result} variant="inline" />
        </span>
      </p>
      <Icons type="drag" />
    </div>
  );
}

function FormulaList({ items, onDragStart, onDragEnd }: any) {
  const variables: any = items.filter((item: any) => item.type === 'var');

  return (
    <div>
      <p className="text-xs opacity-50 mb-2 font-medium">Formulas</p>

      <div className="formula-list__container">
        {variables.map((variable: any, i: number) => (
          <div key={'formula-' + i}>
            <div className="formula-list__item" draggable="true">
              <div className="formula-list__item__name flex flex-row items-center gap-2">
                {/* <img src={'formulaIcon'} width="8px" alt="formula icon" /> */}
                <Icons type="formula" />
                <p className="text-sm">
                  {variable.name ? variable.name : 'unnamed'}
                </p>
              </div>

              <Variable
                blockId={variable.blockId}
                onDragStart={onDragStart}
                onDragEnd={onDragEnd}
              />
            </div>
            {i !== variables.length - 1 && (
              <div className="divider divider-h divider-secondary"></div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default FormulaList;
