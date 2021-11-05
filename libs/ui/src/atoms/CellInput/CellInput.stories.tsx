import { Meta, Story } from '@storybook/react';
import { CellInput, CellInputProps } from './CellInput';

export default {
  title: 'Atoms / Cell Input',
  component: CellInput,
  args: {
    value: 'Edit me',
  },
} as Meta;

export const EditableCellContentsStory: Story<CellInputProps> = (args) => (
  <CellInput {...args} />
);
