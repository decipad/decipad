import { ComponentProps } from 'react';
import { Meta, Story } from '@storybook/react';
import { TableHeaderRow } from '../../molecules';
import { noop } from '../../utils';
import { EditorTable } from './EditorTable';

export default {
  title: 'Molecules / Table Header Row',
  component: TableHeaderRow,
  args: {
    value: {
      variableName: 'TableName',
      columns: [
        {
          columnName: 'FirstName',
          cells: ['Mary', 'Pena', 'Zé'],
          cellType: 'string',
        },
        {
          columnName: 'Numbers',
          cells: ['1', '2', '3'],
          cellType: 'number',
        },
      ],
    },
    onAddColumn: noop,
    onAddRow: noop,
    onChangeCaption: noop,
    onChangeColumnName: noop,
    onChangeColumnType: noop,
    onChangeCell: noop,
    onRemoveColumn: noop,
    onRemoveRow: noop,
    onValidateCell: () => true,
  },
} as Meta;

export const Normal: Story<ComponentProps<typeof EditorTable>> = (args) => (
  <EditorTable {...args} />
);
