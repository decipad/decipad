import { Meta, Story } from '@storybook/react';
import { PermissionType } from '../../organisms/PadUsers/PadUsers';
import { PadTopbar, PadTopbarProps } from './PadTopbar';

export default {
  title: 'Templates / Pad / Topbar',
  args: {
    workspaceName: "John's Workspace",
    padName: 'My first pad',
    users: [
      {
        user: { id: '1', name: 'John Doe' },
        permission: PermissionType.ADMIN,
      },
    ],
    isAdmin: true,
    link: 'peanut-butter-jelly-',
  },
} as Meta;

export const Normal: Story<PadTopbarProps> = (args) => <PadTopbar {...args} />;
