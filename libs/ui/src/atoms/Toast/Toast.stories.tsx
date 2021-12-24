import { ComponentProps } from 'react';
import { Meta, Story } from '@storybook/react';
import { Toast } from './Toast';

export default {
  title: 'Atoms / Toast',
  component: Toast,
} as Meta;

export const Normal: Story<ComponentProps<typeof Toast>> = (props) => (
  <Toast {...props} />
);
