import { Meta, Story } from '@storybook/react';
import { InteractiveDisclaimer } from './InteractiveDisclaimer';

export default {
  title: 'Atoms / UI / Interactice Dislaimer',
  component: InteractiveDisclaimer,
} as Meta;

export const Normal: Story = () => <InteractiveDisclaimer />;
