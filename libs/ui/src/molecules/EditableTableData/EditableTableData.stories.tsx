import { Meta, Story } from '@storybook/react';
import { EditableTableData } from './EditableTableData';

export default {
  title: 'Atoms / Table / Data',
  component: EditableTableData,
  args: {
    children: 'Table Data',
  },
} as Meta;

export const WithRowNumber: Story<typeof EditableTableData> = (args) => (
  <EditableTableData {...args} />
);
