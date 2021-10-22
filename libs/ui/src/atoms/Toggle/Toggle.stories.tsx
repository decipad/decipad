import { Meta, Story } from '@storybook/react';
import { Toggle } from './Toggle';

export default {
  title: 'Atoms / Toggle',
  component: Toggle,
  argTypes: {
    onClick: { action: 'clicked' },
  },
} as Meta;

export const Normal: Story = (args) => (
  <div css={{ padding: '1rem' }}>
    <Toggle {...args} />
  </div>
);
