import { Meta, Story } from '@storybook/react';
import { BoldLeaf } from './Bold';

export default {
  title: 'Legacy/Editor/Leafs/Bold',
  component: BoldLeaf,
  children: {
    text: 'Bold text',
  },
} as Meta;

export const Bold: Story<{ text: string }> = (args) => (
  <BoldLeaf data-slate-leaf={true} data-slate-node="element">
    {args.text}
  </BoldLeaf>
);
