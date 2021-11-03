import { ComponentProps } from 'react';
import { Meta, Story } from '@storybook/react';

import { EditableTableData } from './EditableTableData';
import { noop } from '../../utils';

export default {
  title: 'Molecules / Editable Table Data',
  component: EditableTableData,
  args: {
    onChange: noop,
    value: 'Table Cell',
    rowNumber: 1,
    validate: () => true,
  },
} as Meta;

export const Normal: Story<ComponentProps<typeof EditableTableData>> = (
  args
) => (
  <table style={{ width: '100%' }}>
    <EditableTableData {...args} />
  </table>
);
