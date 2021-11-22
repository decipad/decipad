import { Meta, Story } from '@storybook/react';
import { StrikethroughLeaf } from './Strikethrough';

export default {
  title: 'Legacy/Editor/Leafs/Strikethrough',
  component: StrikethroughLeaf,
  args: {
    text: 'This text is crossed out',
  },
} as Meta;

export const Strikethrough: Story<{ text: string }> = (args) => (
  <StrikethroughLeaf data-slate-leaf={true} data-slate-node="element">
    {args.text}
  </StrikethroughLeaf>
);
