import { Interpreter, SerializedType } from '@decipad/language';
import { getDefined } from '@decipad/utils';
import { css } from '@emotion/react';
import { FC, ReactElement, useCallback, useState } from 'react';
import { MenuItem, TriggerMenuItem } from '../../atoms';
import { MenuList } from '../MenuList/MenuList';

// Data

export type ColumnNames = string[];
export type ColumnTypes = SerializedType[];
export type Columns = [ColumnNames, ColumnTypes, Interpreter.ResultTable];

const dataViewMenuWrapperStyles = css({
  margin: '8px',
});

interface DataViewMenuEntryProps {
  index: number;
  subMenuOpen: boolean;
  columnName: string;
  availableColumns: Columns;
  onSubMenuOpened: (index: number) => void;
  onInsertColumn: (index: number, subIndex?: number) => void;
}

const DataViewMenuEntry: FC<DataViewMenuEntryProps> = ({
  index,
  subMenuOpen,
  columnName,
  availableColumns,
  onSubMenuOpened,
  onInsertColumn,
}) => {
  const [availableColumnNames, availableColumnTypes] = availableColumns;
  const matchingColumnIndex = availableColumnNames.findIndex(
    (availableColumnName) => availableColumnName === columnName
  );
  const type = getDefined(availableColumnTypes[matchingColumnIndex]);

  const onChangeOpen = useCallback(
    (open: boolean) => {
      onSubMenuOpened(open ? index : -1);
    },
    [index, onSubMenuOpened]
  );

  if (matchingColumnIndex !== -1) {
    if (type.kind === 'table') {
      const itemTrigger = <TriggerMenuItem>{columnName}</TriggerMenuItem>;
      return (
        <MenuList
          open={subMenuOpen}
          portal={false}
          itemTrigger={itemTrigger}
          onChangeOpen={onChangeOpen}
        >
          {type.columnNames.map((subColumnName, subColumnIndex) => (
            <MenuItem
              key={subColumnIndex}
              onSelect={() => onInsertColumn(index, subColumnIndex)}
            >
              {subColumnName}
            </MenuItem>
          ))}
        </MenuList>
      );
    }
    return (
      <MenuItem onSelect={() => onInsertColumn(index)}>{columnName}</MenuItem>
    );
  }
  return null;
};

export interface DataViewMenuProps {
  availableColumns: Columns | undefined;
  onInsertColumn: (name: string, serializedType: SerializedType) => void;
}

export const DataViewMenu = ({
  availableColumns,
  onInsertColumn,
}: DataViewMenuProps): ReactElement<DataViewMenuProps> => {
  const [subMenuOpenIndex, setSubMenuOpenIndex] = useState(-1);

  const onSubMenuOpened = useCallback((index: number) => {
    setSubMenuOpenIndex(index);
  }, []);

  const onInsertLocalColumn = useCallback(
    (index: number, subIndex?: number) => {
      const [availableColumnNames, availableColumnTypes] =
        availableColumns ?? [];
      let type = availableColumnTypes?.[index];
      if (!type) {
        return;
      }
      let expr = availableColumnNames?.[index];
      if (!expr) {
        return;
      }
      if (type.kind === 'table' && subIndex != null) {
        const subColumnName = type.columnNames[subIndex];
        if (subColumnName == null) {
          return;
        }
        expr += `.${subColumnName}`;
        type = type.columnTypes[subIndex];
      }
      if (type && expr) {
        onInsertColumn(expr, type);
      }
    },
    [availableColumns, onInsertColumn]
  );

  return (
    <div css={{}}>
      <div css={dataViewMenuWrapperStyles}>
        <MenuList root open portal={false}>
          {availableColumns &&
            availableColumns[0].map((columnName, index) => (
              <DataViewMenuEntry
                key={index}
                index={index}
                subMenuOpen={subMenuOpenIndex === index}
                onSubMenuOpened={onSubMenuOpened}
                columnName={columnName}
                availableColumns={availableColumns}
                onInsertColumn={onInsertLocalColumn}
              />
            ))}
        </MenuList>
      </div>
    </div>
  );
};
