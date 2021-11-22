import { Meta, Story } from '@storybook/react';
import { ItalicLeaf } from './Italic';

export default {
  title: 'Legacy/Editor/Leafs/Italic',
  component: ItalicLeaf,
  args: {
    text: 'Italic text',
  },
} as Meta;

export const Italic: Story<{ text: string }> = (args) => (
  <ItalicLeaf data-slate-leaf={true} data-slate-node="element">
    {args.text}
  </ItalicLeaf>
);
