import { Meta, Story } from '@storybook/react';
import { AccountAvatarMenu, AccountAvatarMenuProps } from './AccountAvatarMenu';

export default {
  title: 'Organisms / Account / AvatarMenu',
  component: AccountAvatarMenu,
  args: {
    name: 'John Doe',
    email: 'john.doe@example.com',
  },
  argTypes: {
    onLogout: { action: 'onLogout' },
  },
} as Meta<AccountAvatarMenuProps>;

export const Normal: Story<AccountAvatarMenuProps> = (args) => (
  <AccountAvatarMenu {...args} />
);
