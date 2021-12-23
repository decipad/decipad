import { Meta, Story } from '@storybook/react';
import { DeciBrand } from './DeciBrand';

export default {
  title: 'Atoms / DeciBrand',
  component: DeciBrand,
} as Meta;

export const Normal: Story = () => <DeciBrand />;
