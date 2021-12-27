import { Meta, Story } from '@storybook/react';
import { LoginPage, LoginPageProps } from './LoginPage';

export default {
  title: 'Pages / Login Page',
  component: LoginPage,
  argTypes: {
    formOnSubmit: {
      action: 'submitted',
    },
  },
} as Meta;

export const Normal: Story<LoginPageProps> = (args) => <LoginPage {...args} />;
