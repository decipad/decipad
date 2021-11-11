import { Meta, Story } from '@storybook/react';
import { NotebookPath, NotebookPathProps } from './NotebookPath';

export default {
  title: 'Molecules / Notebook / Path',
  component: NotebookPath,
  args: {
    workspaceName: "John's workspace",
    notebookName: 'Use of funds',
  },
} as Meta;

export const Normal: Story<NotebookPathProps> = (args) => (
  <NotebookPath {...args} />
);
