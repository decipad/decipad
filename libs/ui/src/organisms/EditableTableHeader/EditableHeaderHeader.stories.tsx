import { Meta, Story } from '@storybook/react';
import { TableHeaderRow } from '../../molecules';
import { noop } from '../../utils';
import { EditableTableHeader } from './EditableTableHeader';

export default {
  title: 'Molecules / Table Header Row',
  component: TableHeaderRow,
} as Meta;

export const Normal: Story = () => (
  <table>
    <TableHeaderRow onAddColumn={noop}>
      <EditableTableHeader
        onChange={noop}
        onChangeColumnType={noop}
        onRemoveColumn={noop}
        type="string"
        value="Header1"
      />
      <EditableTableHeader
        onChange={noop}
        onChangeColumnType={noop}
        onRemoveColumn={noop}
        type="number"
        value="Header2"
      />
    </TableHeaderRow>
  </table>
);
