import { TableData } from '@decipad/editor-types';
import { organisms } from '@decipad/ui';
import { FC } from 'react';
import { useReadOnly } from 'slate-react';
import { useComputer } from '@decipad/react-contexts';
import { parseCell } from '@decipad/editor-utils';
import { formatCell } from '../utils/formatCell';
import {
  addColumn,
  addRow,
  changeCell,
  changeColumnName,
  changeColumnType,
  changeVariableName,
  removeColumn,
  removeRow,
} from './actions';
import { useAggregateColumn } from '../utils/useAggregateColumn';

interface TableInnerProps {
  value: TableData;
  resultId: string;
  onChange: (newData: TableData) => void;
}

/** Table without slate bindings */
export const TableInner = ({
  resultId,
  value,
  onChange,
}: TableInnerProps): ReturnType<FC> => {
  const computer = useComputer();
  const readOnly = useReadOnly();

  const aggregateColumn = useAggregateColumn(resultId);

  return (
    <organisms.EditorTable
      formatValue={(column, text) => formatCell(column.cellType, text)}
      onAddColumn={() => {
        onChange(addColumn(value));
      }}
      onAddRow={() => {
        onChange(addRow(value));
      }}
      onChangeCaption={(newVariableName) => {
        onChange(changeVariableName(value, newVariableName));
      }}
      onChangeCell={(colIndex, rowIndex, newText) => {
        onChange(changeCell(value, { colIndex, rowIndex, newText }));
      }}
      onChangeColumnType={(columnIndex, newType) => {
        onChange(changeColumnType(value, columnIndex, newType));
      }}
      onChangeColumnName={(columnIndex, newColumnName) => {
        onChange(changeColumnName(value, columnIndex, newColumnName));
      }}
      onRemoveColumn={(columnIndex) => {
        onChange(removeColumn(value, columnIndex));
      }}
      onRemoveRow={(rowIndex) => {
        onChange(removeRow(value, rowIndex));
      }}
      onValidateCell={(column, text) =>
        parseCell(column.cellType, text) != null
      }
      parseUnit={computer.getUnitFromText.bind(computer)}
      readOnly={readOnly}
      aggregateColumn={(col, aggregation) =>
        aggregateColumn(
          { ...col, aggregations: [...col.aggregations] },
          aggregation
        )
      }
      value={{
        ...value,
        columns: value.columns.map((col) => ({
          ...col,
          aggregations: new Set(col.aggregations),
        })),
      }}
    />
  );
};
