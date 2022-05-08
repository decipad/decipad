import { Meta, Story } from '@storybook/react';
import { WorkspaceMenu } from './WorkspaceMenu';

const args = {
  numberOfOtherWorkspaces: 2,
};

export default {
  title: 'Organisms / UI / Workspace / Menu',
  component: WorkspaceMenu,
  args,
  parameters: {
    chromatic: { viewports: [320, 1280, 3840] },
  },
} as Meta;

export const Normal: Story<typeof args> = ({ numberOfOtherWorkspaces }) => (
  <WorkspaceMenu
    Heading="h1"
    activeWorkspace={{ name: 'Active Workspace', href: '', numberOfMembers: 1 }}
    otherWorkspaces={Array(numberOfOtherWorkspaces)
      .fill(null)
      .map((_, i) => ({
        id: String(i),
        name: `Workspace ${i + 1}`,
        href: '',
        numberOfMembers: 2,
      }))}
  />
);
