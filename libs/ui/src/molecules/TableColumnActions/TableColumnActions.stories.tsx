import { Meta, Story } from '@storybook/react';
import { TableColumnActions } from './TableColumnActions';

export default {
  title: 'Molecules / Table / Column Actions',
  component: TableColumnActions,
} as Meta;

export const Menu: Story = () => (
  // eslint-disable-next-line no-console
  <TableColumnActions onSelect={console.log} />
);
