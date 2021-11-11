import { Meta, Story } from '@storybook/react';
import { Toggle } from './Toggle';

export default {
  title: 'Atoms / Toggle',
  component: Toggle,
  argTypes: {
    onClick: { action: 'clicked' },
  },
} as Meta;

export const Normal: Story = (args) => <Toggle {...args} />;
