import { ComponentProps } from 'react';
import { Meta, Story } from '@storybook/react';
import { TableHeader } from './TableHeader';

export default {
  title: 'Molecules / Table / Header',
  component: TableHeader,
  args: {
    children: 'Column title',
    type: 'string',
  },
} as Meta;

export const Normal: Story<ComponentProps<typeof TableHeader>> = (args) => (
  <TableHeader {...args} />
);
