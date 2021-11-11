import { Meta, Story } from '@storybook/react';
import { sidePadding } from '../../storybook-utils';
import { PadAvatar, PadAvatarProps } from './PadAvatar';

export default {
  title: 'Molecules / Pad / Avatar',
  component: PadAvatar,
  args: {
    name: 'John Doe',
  },
  decorators: [sidePadding(6)],
} as Meta;

export const Normal: Story<PadAvatarProps> = (args) => <PadAvatar {...args} />;

Normal.args = {
  permission: 'Viewer',
};

export const Admin: Story<PadAvatarProps> = (args) => <PadAvatar {...args} />;

Admin.args = {
  permission: 'Admin',
};
