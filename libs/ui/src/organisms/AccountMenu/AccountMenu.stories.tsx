import { Meta, Story } from '@storybook/react';
import { AccountMenu, AccountMenuProps } from './AccountMenu';

export default {
  title: 'Organisms / UI / Account / Menu',
  component: AccountMenu,
  args: {
    name: 'John Doe',
    email: 'john.doe@example.com',
  },
  parameters: {
    chromatic: { viewports: [320, 1280, 3840] },
  },
} as Meta<AccountMenuProps>;

export const Normal: Story<AccountMenuProps> = (args) => (
  <AccountMenu {...args} />
);
