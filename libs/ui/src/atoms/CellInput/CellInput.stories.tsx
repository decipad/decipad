import { Meta, Story } from '@storybook/react';
import { CellInput, CellInputProps } from './CellInput';
import { noop } from '../../utils';

export default {
  title: 'Atoms / Cell Input',
  component: CellInput,
  args: {
    onChange: noop,
    validate: noop,
    value: 'Edit me',
  },
} as Meta;

export const EditableCellContentsStory: Story<CellInputProps> = (args) => (
  <CellInput {...args} />
);
