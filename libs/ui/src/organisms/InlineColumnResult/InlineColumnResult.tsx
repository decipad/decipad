import { Fragment } from 'react';
import { Interpreter } from '@decipad/computer';
import { CodeResult } from '../CodeResult/CodeResult';
import { CodeResultProps } from '../../types';

export const InlineColumnResult = ({
  value,
  type,
  element,
}: CodeResultProps<'materialized-column'>): ReturnType<React.FC> => {
  const { cellType } = type;

  if (!cellType) {
    return null;
  }

  const columnValue = value as Interpreter.ResultMaterializedColumn;
  return (
    <span>
      {columnValue?.map((row, rowIndex) => {
        return (
          <Fragment key={rowIndex}>
            <CodeResult
              value={row}
              variant="inline"
              type={cellType}
              element={element}
            />
            {rowIndex < columnValue.length - 1 && ', '}
          </Fragment>
        );
      })}
    </span>
  );
};
