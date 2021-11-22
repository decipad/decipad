import { Meta, Story } from '@storybook/react';
import { CodeLeaf } from './Code';

export default {
  title: 'Legacy/Editor/Leafs/Code',
  component: CodeLeaf,
  args: {
    text: '10 apples',
  },
} as Meta;

export const Code: Story<{ text: string }> = (args) => (
  <CodeLeaf data-slate-leaf={true} data-slate-node="element">
    {args.text}
  </CodeLeaf>
);
