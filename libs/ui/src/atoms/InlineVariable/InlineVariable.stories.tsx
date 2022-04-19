import { Meta, Story } from '@storybook/react';
import { InlineVariable } from './InlineVariable';

export default {
  title: 'Atoms / Editor / Text / Inline / Inline Variable',
  component: InlineVariable,
  args: {
    children: 'Text',
  },
} as Meta;

export const Normal: Story<{ children: string }> = (args) => (
  <InlineVariable {...args} />
);
