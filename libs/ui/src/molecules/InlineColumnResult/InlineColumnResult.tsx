import { Fragment } from 'react';
import { Interpreter } from '@decipad/language';
import { getInlineResultComponent, ResultTypeProps } from '../../lib/results';

export const InlineColumnResult = ({
  value,
  type,
}: ResultTypeProps): ReturnType<React.FC> => {
  // const { indexLabels } = useResults();
  const { /* indexedBy, */ cellType } = type;

  if (!cellType) {
    return null;
  }

  const { length } = value as Interpreter.ResultColumn;
  return (
    <>
      {(value as Interpreter.ResultColumn).map((row, rowIndex) => {
        // const labels = indexLabels.get(indexedBy ?? '');
        const TypeResult = getInlineResultComponent({ type: cellType, value });

        if (TypeResult == null) {
          return null;
        }

        return (
          <Fragment key={rowIndex}>
            <TypeResult type={cellType} value={row} />
            {rowIndex - 1 < length && ', '}
          </Fragment>
        );
      })}
    </>
  );
};
