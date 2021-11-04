import { ComponentProps } from 'react';
import { Meta, Story } from '@storybook/react';
import { TableHeader } from './TableHeader';
import { noop } from '../../utils';

export default {
  title: 'Molecules / Table Header',
  component: TableHeader,
  args: {
    children: 'Column title',
    onChangeColumnType: noop,
    onRemoveColumn: noop,
    type: 'string',
  },
} as Meta;

export const Normal: Story<ComponentProps<typeof TableHeader>> = (args) => (
  <TableHeader {...args} />
);
