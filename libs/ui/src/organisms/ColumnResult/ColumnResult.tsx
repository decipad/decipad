import { FC } from 'react';
import { css } from '@emotion/react';
import { Interpreter } from '@decipad/language';
import { cssVar } from '../../primitives';
import { TableData } from '../../atoms';
import { TableRow } from '../../molecules';
import { CodeResult, InlineColumnResult, Table } from '..';
import { ResultTypeProps } from '../../lib/results';
import { useResults } from '../../lib/Contexts/Results';

const rowLabelStyles = css({
  color: cssVar('weakTextColor'),
});

export const ColumnResult = ({
  depth = 0,
  type,
  value,
  variant = 'block',
}: ResultTypeProps): ReturnType<FC> => {
  const { indexLabels } = useResults();

  if (variant === 'inline') {
    return <InlineColumnResult type={type} value={value} />;
  }

  const { indexedBy, cellType } = type;

  if (!cellType) {
    return null;
  }

  return (
    <Table border={depth > 0 ? 'inner' : 'all'} fullWidth>
      {/* TODO: Column caption should say the name of the variable (if there is one. */}
      <tbody>
        {(value as Interpreter.ResultColumn).map((row, rowIndex) => {
          const labels = indexLabels.get(indexedBy ?? '');

          return (
            <TableRow key={rowIndex} readOnly>
              {labels && (
                <TableData>
                  <span css={rowLabelStyles}>{labels[rowIndex]}</span>
                </TableData>
              )}
              <TableData
                padding={cellType.cellType != null ? 'none' : 'normal'}
              >
                <CodeResult
                  depth={depth + 1}
                  type={cellType}
                  value={row}
                  variant="block"
                />
              </TableData>
            </TableRow>
          );
        })}
      </tbody>
    </Table>
  );
};
