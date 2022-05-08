import { Meta, Story } from '@storybook/react';
import { NotebookListItemActions } from './NotebookListItemActions';

export default {
  title: 'Molecules / UI / Notebook List / Item Actions',
  component: NotebookListItemActions,
  parameters: {
    chromatic: { viewports: [320, 1280, 3840] },
  },
} as Meta;

export const Normal: Story = () => (
  <NotebookListItemActions href="" exportFileName="" exportHref="" />
);
