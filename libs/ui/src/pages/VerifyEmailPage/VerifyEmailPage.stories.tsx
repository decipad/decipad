import { Meta, Story } from '@storybook/react';
import { VerifyEmailPage } from './VerifyEmailPage';

export default {
  title: 'Pages / Email Confirmation',
  component: VerifyEmailPage,
} as Meta;

export const Normal: Story = () => <VerifyEmailPage />;
