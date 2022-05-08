import { Meta, Story } from '@storybook/react';
import { WorkspaceNavigation } from './WorkspaceNavigation';

export default {
  title: 'Organisms / UI / Workspace / Navigation',
  component: WorkspaceNavigation,
  parameters: {
    chromatic: { viewports: [320, 1280, 3840] },
  },
} as Meta;

export const Normal: Story = () => (
  <WorkspaceNavigation allNotebooksHref="" preferencesHref="" />
);
