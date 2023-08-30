import { Meta, StoryFn } from '@storybook/react';
import {
  NotebookPublishingPopUp,
  NotebookSharingPopUpProps,
} from './NotebookPublishingPopUp';

const args: NotebookSharingPopUpProps = {
  notebook: {
    id: 'id',
    name: 'Notebook',
    access: {},
    padConnectionParams: {
      url: 'url',
      token: 'token',
    },
    snapshots: [],
  },
  hasUnpublishedChanges: false,
  isPublished: false,
};

export default {
  title: 'Organisms / UI / Publish / Button',
  component: NotebookPublishingPopUp,
  args,
  argTypes: {
    onToggleMakePublic: {
      action: true,
    },
  },
} as Meta<typeof args>;

export const Unpublished: StoryFn<typeof args> = (props) => (
  <NotebookPublishingPopUp {...props} />
);

export const Published: StoryFn<typeof args> = (props) => (
  <NotebookPublishingPopUp {...props} />
);
Published.args = {
  isPublished: true,
};

export const Republish: StoryFn<typeof args> = (props) => (
  <NotebookPublishingPopUp {...props} />
);
Republish.args = {
  hasUnpublishedChanges: true,
  isPublished: true,
};
