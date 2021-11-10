import { Meta, Story } from '@storybook/react';
import { TableData } from './TableData';

export default {
  title: 'Atoms / Table / Data',
  component: TableData,
  args: {
    children: 'Table Data',
    rowNumber: 1,
  },
} as Meta;

export const WithRowNumber: Story<typeof TableData> = (args) => (
  <TableData {...args} />
);
