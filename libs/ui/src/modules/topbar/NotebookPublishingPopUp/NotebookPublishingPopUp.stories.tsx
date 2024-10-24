import { noop } from '@decipad/utils';
import { Meta, StoryFn } from '@storybook/react';
import {
  NotebookPublishingPopUp,
  NotebookSharingPopUpProps,
} from './NotebookPublishingPopUp';

const args: NotebookSharingPopUpProps = {
  onPublish: async () => {},
  snapshots: [],
  workspaceId: 'workspace id',
  notebookId: 'notebook id',
  notebookName: 'notebookName',
  onChange: noop as any,
  onInvite: noop as any,
  onRemove: noop as any,
  onUpdatePublish: noop as any,
  onRestore: noop as any,
  publishedVersionState: 'unpublished-changes',
  isPremium: false,
  publishingState: 'PRIVATE',
  selectedTab: 'publishing',
  onChangeSelectedTab: () => {},
  allowDuplicate: true,
  onUpdateAllowDuplicate: async () => {},
  onAddAlias: async () => {},
  onUpsertAlias: async () => {
    return { id: undefined };
  },
  onRemoveAlias: async () => {},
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

export const Unpublished: StoryFn<typeof args> = (
  props: NotebookSharingPopUpProps
) => <NotebookPublishingPopUp {...props} />;

export const Published: StoryFn<typeof args> = (
  props: NotebookSharingPopUpProps
) => <NotebookPublishingPopUp {...props} />;

export const Republish: StoryFn<typeof args> = (
  props: NotebookSharingPopUpProps
) => <NotebookPublishingPopUp {...props} />;
