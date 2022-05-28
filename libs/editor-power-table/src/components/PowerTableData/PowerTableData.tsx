import { FC } from 'react';
import { SerializedType, Interpreter } from '@decipad/computer';
import { PowerTableDataLayout } from '..';

interface PowerTableDataProps {
  values: Interpreter.ResultTable;
  types: SerializedType[];
}

export const PowerTableData: FC<PowerTableDataProps> = ({ values, types }) => {
  return <PowerTableDataLayout values={values} types={types} />;
};
