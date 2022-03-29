import { ComponentProps } from 'react';
import { Meta, Story } from '@storybook/react';

import { EditableExpression } from './EditableExpression';

export default {
  title: 'Molecules / Expression / Editable Expression',
  component: EditableExpression,
  args: {
    focused: true,
    content: 'bananas',
  },
  children: <span>bananas</span>,
} as Meta;

export const Normal: Story<ComponentProps<typeof EditableExpression>> = (
  args
) => (
  <table style={{ width: '100%' }}>
    <EditableExpression {...args} />
  </table>
);
