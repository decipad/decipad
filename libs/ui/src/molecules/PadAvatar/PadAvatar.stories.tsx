import { Meta, Story } from '@storybook/react';
import { PadAvatar, PadAvatarProps } from './PadAvatar';

export default {
  title: 'Molecules / Pad / Avatar',
  component: PadAvatar,
  args: {
    name: 'John Doe',
  },
} as Meta;

export const Normal: Story<PadAvatarProps> = (args) => (
  <div css={{ padding: '1rem' }}>
    <PadAvatar {...args} />
  </div>
);

Normal.args = {
  permission: 'Viewer',
};

export const Admin: Story<PadAvatarProps> = (args) => (
  <div css={{ padding: '1rem' }}>
    <PadAvatar {...args} />
  </div>
);

Admin.args = {
  permission: 'Admin',
};
