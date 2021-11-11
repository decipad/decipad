import { Meta, Story } from '@storybook/react';
import { ComponentProps } from 'react';
import { PadTopbar } from './PadTopbar';

const args: ComponentProps<typeof PadTopbar> = {
  workspaceName: "John's Workspace",
  padName: 'My first pad',
  users: [
    {
      user: { id: '1', name: 'John Doe' },
      permission: 'ADMIN',
    },
  ],
  isAdmin: true,
  link: 'peanut-butter-jelly-',
};
export default {
  title: 'Templates / Pad / Topbar',
  args,
} as Meta;

export const Normal: Story<typeof args> = (props) => <PadTopbar {...props} />;
