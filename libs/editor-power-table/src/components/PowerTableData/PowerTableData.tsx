import { FC } from 'react';
import { SerializedType } from '@decipad/computer';
import { useLayoutData } from '../../hooks';
import { PowerTableInput } from '../../types';
import { PowerRow } from '../PowerRow';

interface PowerTableDataProps {
  data: PowerTableInput;
  columnTypes: SerializedType[];
}

export const PowerTableData: FC<PowerTableDataProps> = ({
  data,
  columnTypes,
}) => {
  const layoutData = useLayoutData(data, columnTypes);

  return (
    <>
      {layoutData.map((row) => (
        <PowerRow row={row} />
      ))}
    </>
  );
};
