import { Children, FC, ReactNode } from 'react';
import { isElement } from 'react-is';
import { TableData } from '../../atoms';
import { table } from '../../styles';
import { EditableTableData } from '..';
import { AggregateTableData } from '../AggregateTableData/AggregateTableData';

type TableRowProps = {
  readonly children: ReactNode;
  readonly rightGutter?: ReactNode;
};

export const TableRow = ({
  children,
  rightGutter,
}: TableRowProps): ReturnType<FC> => {
  return (
    <tr
      css={{
        display: 'grid',
        gridTemplate: table.rowTemplate(
          Children.toArray(children).length,
          !!rightGutter
        ),
      }}
    >
      {Children.map(children, (child) => {
        if (child == null) {
          return null;
        }
        if (
          isElement(child) &&
          (child.type === TableData ||
            child.type === EditableTableData ||
            child.type === AggregateTableData)
        ) {
          return child;
        }
        console.error(
          'Received child that is not a table data component',
          child
        );
        throw new Error('Expected all children to be table data components');
      })}
      {rightGutter}
    </tr>
  );
};
