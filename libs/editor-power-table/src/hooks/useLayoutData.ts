import { useMemo } from 'react';
import { SerializedType } from '@decipad/computer';
import { PowerTableInput, PowerTableDataLayout } from '../types';

const layoutPowerData = (
  data: PowerTableInput,
  columnTypes: SerializedType[]
): PowerTableDataLayout => {
  if (data.length < 1) {
    return [];
  }
  const firstCol = data[0];
  firstCol.map((cell, index) => {});
};

export const useLayoutData = (
  data: PowerTableInput,
  columnTypes: SerializedType[]
): PowerTableDataLayout => {
  return useMemo(() => layoutPowerData(data, columnTypes), [columnTypes, data]);
};
