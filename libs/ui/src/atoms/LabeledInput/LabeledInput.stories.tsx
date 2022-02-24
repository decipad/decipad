import { Meta, Story } from '@storybook/react';
import { LabeledInput } from './LabeledInput';

const args = {
  forId: 'inputId',
  text: 'This is the label text',
};

export default {
  title: 'Atoms / Inputs / Labeled Input',
  component: LabeledInput,
  args,
} as Meta;

export const Normal: Story = () => (
  <LabeledInput {...args}>
    <input id="inputId"></input>
  </LabeledInput>
);
