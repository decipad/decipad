import { Meta, Story } from '@storybook/react';
import { TableColumnMenu } from './TableColumnMenu';
import { noop } from '../../utils';

export default {
  title: 'Organisms / Table Column Menu',
  component: TableColumnMenu,
} as Meta;

export const Normal: Story = () => (
  <TableColumnMenu onChangeColumnType={noop} />
);
