import { FC, ReactNode } from 'react';
import { PlateComponentAttributes } from '@decipad/editor-types';
import { Interpreter, SerializedType } from '@decipad/computer';

type ColumnNames = string[];
type ColumnTypes = SerializedType[];
type Columns = [ColumnNames, ColumnTypes, Interpreter.ResultTable];

export interface DataViewColumnHeaderRowProps {
  onInsertColumn: (name: string, serializedType: SerializedType) => void;
  onDeleteColumn: () => void;
  sortedColumns: Columns | undefined;
  columnNames: string[] | undefined;
  attributes?: PlateComponentAttributes;
  children?: ReactNode;
}

export const DataViewColumnHeaderRow = ({
  attributes,
  children,
  sortedColumns,
  onInsertColumn,
  columnNames,
}: DataViewColumnHeaderRowProps): ReturnType<FC> => {
  return (
    <tr {...attributes} contentEditable={false}>
      {children}
      {/* <ComponentHere!> */}
      <div>
        {sortedColumns &&
          columnNames
            ?.filter((columnName) => {
              return !sortedColumns[0].find(
                (sortedColumnName) => sortedColumnName === columnName
              );
            })
            .map((filteredSortedColumnName) => {
              const matchingSortedColumnIndex = sortedColumns[0].findIndex(
                (sortedColumnName) =>
                  sortedColumnName === filteredSortedColumnName
              );

              if (matchingSortedColumnIndex !== -1) {
                return (
                  <button
                    onClick={() =>
                      onInsertColumn(
                        filteredSortedColumnName,
                        sortedColumns[1][matchingSortedColumnIndex]
                      )
                    }
                  >
                    {filteredSortedColumnName}
                  </button>
                );
              }
              return null;
            })}
      </div>
    </tr>
  );
};
