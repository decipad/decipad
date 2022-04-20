import { Meta, Story } from '@storybook/react';
import { ComponentProps } from 'react';
import { Rocket } from '../../icons';
import { brand500 } from '../../primitives';
import { NotebookIconButton } from './NotebookIconButton';

const args: ComponentProps<typeof NotebookIconButton> = {
  children: <Rocket />,
  selected: false,
  color: brand500,
};

export default {
  title: 'Atoms / Notebook Icon Button',
  component: NotebookIconButton,
  args,
  argTypes: {
    onClick: {
      action: 'clicked!',
    },
  },
} as Meta<typeof args>;

export const Normal: Story<typeof args> = (props) => (
  <NotebookIconButton {...props} />
);
