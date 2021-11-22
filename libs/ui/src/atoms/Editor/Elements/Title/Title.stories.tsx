import { Meta, Story } from '@storybook/react';
import { TitleElement } from './Title';

export default {
  title: 'Legacy/Editor/Elements/Title',
  component: TitleElement,
  args: {
    children: 'Notebook Title',
  },
} as Meta;

interface ArgTypes {
  children: string;
}

export const Title: Story<ArgTypes> = (args) => (
  <TitleElement data-slate-leaf={true} data-slate-node="element">
    {args.children}
  </TitleElement>
);
