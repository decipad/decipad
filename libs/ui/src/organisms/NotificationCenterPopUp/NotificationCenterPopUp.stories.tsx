import { Meta, Story } from '@storybook/react';
import { NotificationCenterPopUp } from './NotificationCenterPopUp';

const args = {
  notebook: {
    id: 'nbid',
    name: 'My notebook',
    snapshots: [{ createdAt: '1970-01-20T07:09:01.191Z' }],
  },
  hasUnpublishedChanges: false,
  isPublished: false,
};

export default {
  title: 'Organisms / UI / Notification Center / Button',
  component: NotificationCenterPopUp,
  args,
  argTypes: {
    onToggleMakePublic: {
      action: true,
    },
  },
} as Meta<typeof args>;

export const Unpublished: Story<typeof args> = (props) => (
  <NotificationCenterPopUp {...props} />
);

export const Published: Story<typeof args> = (props) => (
  <NotificationCenterPopUp {...props} />
);
Published.args = {
  isPublished: true,
};

export const Republish: Story<typeof args> = (props) => (
  <NotificationCenterPopUp {...props} />
);
Republish.args = {
  hasUnpublishedChanges: true,
  isPublished: true,
};
