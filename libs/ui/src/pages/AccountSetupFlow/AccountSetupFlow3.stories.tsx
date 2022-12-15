import { Meta, Story } from '@storybook/react';
import { AccountSetupFlow3 } from './AccountSetupFlow3';

export default {
  title: 'Pages / Account / Setup / Screen 3',
  component: AccountSetupFlow3,
} as Meta;

export const Normal: Story = () => <AccountSetupFlow3 email="nobody@foo.bar" />;

export const WithGravatar: Story = () => (
  <AccountSetupFlow3 email="kelly@n1n.co" />
);
