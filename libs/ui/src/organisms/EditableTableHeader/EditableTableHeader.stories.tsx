import { Meta, Story } from '@storybook/react';
import { TableHeaderRow } from '../../molecules';
import { EditableTableHeader } from './EditableTableHeader';

export default {
  title: 'Organisms / Editor / Table / Header',
  component: TableHeaderRow,
} as Meta;

export const Normal: Story = () => (
  <table>
    <TableHeaderRow>
      <EditableTableHeader type="string" value="Header1" />
      <EditableTableHeader type="number" value="Header2" />
    </TableHeaderRow>
  </table>
);
