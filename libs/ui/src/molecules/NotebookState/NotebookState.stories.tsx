import { Meta, Story } from '@storybook/react';
import { ComponentProps } from 'react';
import { NotebookState } from './NotebookState';

const args: ComponentProps<typeof NotebookState> = {
  undo: () => {},
  redo: () => {},
  canUndo: true,
  canRedo: true,
  readOnly: true,
};

export default {
  title: 'Molecules / UI / Notebook / State',
  component: NotebookState,
  args,
} as Meta<typeof args>;

export const Normal: Story<typeof args> = (props) => (
  <NotebookState {...props} />
);
