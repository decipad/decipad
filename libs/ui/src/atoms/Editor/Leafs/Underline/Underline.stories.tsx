import { Meta, Story } from '@storybook/react';
import { UnderlineLeaf } from './Underline';

export default {
  title: 'Legacy/Editor/Leafs/Underline',
  component: UnderlineLeaf,
  args: {
    text: 'Underlined text',
  },
} as Meta;

export const Underline: Story<{ text: string }> = (args) => (
  <UnderlineLeaf data-slate-leaf={true} data-slate-node="element">
    {args.text}
  </UnderlineLeaf>
);
