import {
  FC,
  PropsWithChildren,
  createContext,
  useContext,
  useState,
} from 'react';
import { Result } from '@decipad/computer';
import { BehaviorSubject } from 'rxjs';
import { DataViewContextValueImpl } from './DataViewContextValue';
import { AggregationColumnResult } from '../types';

export interface DataViewContextValue {
  setSourceColumn: (
    columnIndex: number,
    columnResult: Result.Result<'column'>
  ) => void;
  setSourceColumnName: (columnIndex: number, columnName: string) => void;
  unsetSourceColumnName: (columnIndex: number) => void;
  unsetSourceColumn: (columnIndex: number) => void;
  setAggregationColumnResult: (
    columnIndex: number,
    groupIndex: number,
    result: AggregationColumnResult
  ) => void;
  unsetAggregationColumnResult: (
    columnIndex: number,
    groupIndex: number
  ) => void;
  tableResult: BehaviorSubject<Result.Result<'table'>>;
}

const createDataViewContextValue = (): DataViewContextValue =>
  new DataViewContextValueImpl();

export const DataViewResultContext = createContext<DataViewContextValue>(
  createDataViewContextValue()
);

export const DataViewResultContextProvider: FC<PropsWithChildren> = ({
  children,
}) => {
  const [value] = useState<DataViewContextValue>(createDataViewContextValue);
  return (
    <DataViewResultContext.Provider value={value}>
      {children}
    </DataViewResultContext.Provider>
  );
};

export const useDataViewResult = () => useContext(DataViewResultContext);
