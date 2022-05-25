import { FC } from 'react';
import { SerializedType, Interpreter } from '@decipad/computer';
import { usePowerTableLayoutData } from '../../hooks';
import { PowerHeader, PowerTableDataLayout, SmartRow } from '..';

interface PowerTableDataProps {
  data: Interpreter.ResultTable;
  columnTypes: SerializedType[];
}

export const PowerTableData: FC<PowerTableDataProps> = ({
  data,
  columnTypes,
}) => {
  const { layout } = usePowerTableLayoutData(data, columnTypes);

  return (
    <PowerTableDataLayout
      layout={layout}
      Header={PowerHeader}
      Smart={SmartRow}
    />
  );
};
