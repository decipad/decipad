import { Meta, Story } from '@storybook/react';
import { ListItemElement } from './ListItem';

export default {
  title: 'Legacy/Editor/Elements/List Item',
  component: ListItemElement,
  args: {
    children: 'Notebook Title',
  },
} as Meta;

interface ArgTypes {
  children: string;
}

export const Title: Story<ArgTypes> = (args) => (
  <ListItemElement data-slate-leaf={true} data-slate-node="element">
    {args.children}
  </ListItemElement>
);
