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
  availableColumns: Columns | undefined;
  attributes?: PlateComponentAttributes;
  children?: ReactNode;
}

export const DataViewColumnHeaderRow = ({
  attributes,
  children,
  onInsertColumn,
  availableColumns,
}: DataViewColumnHeaderRowProps): ReturnType<FC> => {
  return (
    <tr {...attributes} contentEditable={false}>
      {children}
      {/* <ComponentHere!> */}
      <div>
        {availableColumns &&
          availableColumns[0].map((availableColumnName, index) => {
            const matchingColumnIndex = availableColumns[0].findIndex(
              (columnName) => columnName === availableColumnName
            );

            if (matchingColumnIndex !== -1) {
              return (
                <button
                  key={index}
                  onClick={() =>
                    onInsertColumn(
                      availableColumnName,
                      availableColumns[1][matchingColumnIndex]
                    )
                  }
                >
                  {availableColumnName}
                </button>
              );
            }
            return null;
          })}
      </div>
    </tr>
  );
};
