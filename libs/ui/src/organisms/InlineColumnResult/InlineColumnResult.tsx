import { Fragment } from 'react';
import { useMaterializedColumnResultValue } from '@decipad/editor-utils';
import { CodeResult } from '../CodeResult/CodeResult';
import { CodeResultProps } from '../../types';

export const InlineColumnResult = ({
  value,
  type,
  element,
}: CodeResultProps<'materialized-column'>): ReturnType<React.FC> => {
  const { cellType } = type;

  const materializedValue = useMaterializedColumnResultValue(value);

  if (!cellType) {
    return null;
  }

  return (
    <span>
      {materializedValue?.map((row, rowIndex) => {
        return (
          <Fragment key={rowIndex}>
            <CodeResult
              value={row}
              variant="inline"
              type={cellType}
              element={element}
            />
            {rowIndex < materializedValue.length - 1 && ', '}
          </Fragment>
        );
      })}
    </span>
  );
};
