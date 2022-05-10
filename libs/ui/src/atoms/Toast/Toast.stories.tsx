import { ToastType } from '@decipad/toast';
import { Meta, Story } from '@storybook/react';
import { ComponentProps } from 'react';
import { Toast } from './Toast';

const toasts = ['info', 'success', 'error', 'warning'];

export default {
  title: 'Atoms / UI / Toast',
  component: Toast,
} as Meta<ComponentProps<typeof Toast>>;

export const Normal: Story = () => (
  <div>
    {toasts.map((type) => (
      <Toast
        appearance={type as ToastType}
        children={`This is a ${type} message`}
      />
    ))}
  </div>
);
