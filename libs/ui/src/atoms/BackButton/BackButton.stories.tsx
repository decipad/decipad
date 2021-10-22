import { Meta, Story } from '@storybook/react';
import { BackButton } from './BackButton';

export default {
  title: 'Atoms / Back Button',
  component: BackButton,
  argTypes: {
    onClick: { action: 'clicked' },
  },
} as Meta;

export const Normal: Story<{ onClick: () => void }> = (args) => (
  <BackButton {...args} />
);
