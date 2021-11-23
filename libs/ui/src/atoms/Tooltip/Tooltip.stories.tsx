import { Meta, Story } from '@storybook/react';
import { Tooltip } from './Tooltip';

export default {
  title: 'Atoms / Tooltip',
  component: Tooltip,
} as Meta;

export const Normal: Story = () => (
  <Tooltip button={<button>Hover me</button>} aria-label="John Doe">
    <div>John Doe</div>
  </Tooltip>
);
