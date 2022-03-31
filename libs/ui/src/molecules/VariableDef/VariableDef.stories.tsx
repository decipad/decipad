import { Meta, Story } from '@storybook/react';

import { VariableDef } from './VariableDef';

const args = {
  focused: true,
  empty: true,
  content: 'bananas',
  children: <span>children</span>,
};

export default {
  title: 'Molecules / Editor / Variable',
  component: VariableDef,
  args,
} as Meta;

export const Normal: Story<typeof args> = (props) => <VariableDef {...props} />;
