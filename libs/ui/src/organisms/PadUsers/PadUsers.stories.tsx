import { Meta, Story } from '@storybook/react';
import { PadUsers, PadUsersProps } from './PadUsers';

export default {
  title: 'Organisms / Pad / Users',
  component: PadUsers,
  args: {
    users: [
      {
        name: 'Doe John',
        permission: 'Viewer',
      },
      {
        name: 'John Doe',
        permission: 'Admin',
      },
    ],
  },
} as Meta;

export const Normal: Story<PadUsersProps> = (args) => (
  <div css={{ padding: '1rem' }}>
    <PadUsers {...args} />
  </div>
);
