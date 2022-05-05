import { Meta, Story } from '@storybook/react';
import { VariableSliderMenu } from './VariableSliderMenu';

export default {
  title: 'Organisms / Editor / Variable Editor / Slider Menu',
  component: VariableSliderMenu,
} as Meta;

export const Normal: Story = () => (
  <VariableSliderMenu trigger={<button>anchor</button>} />
);
