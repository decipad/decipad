import { Meta, Story } from '@storybook/react';
import { TableHeader } from '..';
import { noop } from '../../utils';
import { TableHeaderRow } from './TableHeaderRow';

export default {
  title: 'Molecules / Table Header Row',
  component: TableHeaderRow,
} as Meta;

export const Normal: Story = () => (
  <table>
    <TableHeaderRow onAddColumn={noop}>
      <TableHeader
        onChangeColumnType={noop}
        onRemoveColumn={noop}
        type="string"
      >
        Header1
      </TableHeader>
      <TableHeader
        onChangeColumnType={noop}
        onRemoveColumn={noop}
        type="number"
      >
        Header2
      </TableHeader>
    </TableHeaderRow>
  </table>
);
