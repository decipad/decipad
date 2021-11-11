import { Meta, Story } from '@storybook/react';
import { sidePadding } from '../../storybook-utils';
import { NotebookAvatar, NotebookAvatarProps } from './NotebookAvatar';

export default {
  title: 'Molecules / Notebook / Avatar',
  component: NotebookAvatar,
  args: {
    name: 'John Doe',
  },
  decorators: [sidePadding(6)],
} as Meta;

export const Normal: Story<NotebookAvatarProps> = (args) => (
  <NotebookAvatar {...args} />
);

Normal.args = {
  permission: 'Viewer',
};

export const Admin: Story<NotebookAvatarProps> = (args) => (
  <NotebookAvatar {...args} />
);

Admin.args = {
  permission: 'Admin',
};
