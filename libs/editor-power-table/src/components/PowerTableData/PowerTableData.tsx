import { FC } from 'react';
import { SerializedType, Interpreter } from '@decipad/computer';
import { usePowerTableLayoutData } from '../../hooks';
import { PowerRow } from '../PowerRow';

interface PowerTableDataProps {
  data: Interpreter.ResultTable;
  columnTypes: SerializedType[];
}

export const PowerTableData: FC<PowerTableDataProps> = ({
  data,
  columnTypes,
}) => {
  const { layout } = usePowerTableLayoutData(data, columnTypes);
  const lastIndex = layout.length - 1;

  return (
    <>
      {layout.map((rowLayout, index) => (
        <PowerRow
          key={index}
          layout={rowLayout}
          isLastRow={index === lastIndex}
        />
      ))}
    </>
  );
};
