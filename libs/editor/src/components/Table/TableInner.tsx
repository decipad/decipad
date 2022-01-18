import { FC } from 'react';

import { organisms, TableData } from '@decipad/ui';

import { deserializeUnit, stringifyUnits } from '@decipad/language';
import Fraction from '@decipad/fraction';
import {
  changeVariableName,
  addColumn,
  addRow,
  changeCell,
  changeColumnName,
  changeColumnType,
  removeColumn,
  removeRow,
} from './actions';
import { parseCell } from '../../utils/parseCell';
import { useComputer } from '../../contexts/Computer';

interface TableInnerProps {
  value: TableData;
  onChange: (newData: TableData) => void;
}

/** Table without slate bindings */
export const TableInner = ({
  value,
  onChange,
}: TableInnerProps): ReturnType<FC> => {
  const computer = useComputer();
  return (
    <organisms.EditorTable
      formatValue={(column, text) =>
        column.cellType.kind === 'number' && column.cellType.unit != null
          ? `${text} ${stringifyUnits(
              deserializeUnit(column.cellType.unit),
              new Fraction(text)
            )}`
          : text
      }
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
      value={value}
    />
  );
};
