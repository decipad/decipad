import { Meta, Story } from '@storybook/react';
import { EditorColumns } from './EditorColumns';

const lorem = `Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do 
eiusmod tempor incididunt ut labore et dolore magna aliqua. Et tortor 
consequat id porta nibh venenatis cras. Imperdiet dui accumsan sit amet nulla 
facilisi morbi tempus. Fusce ut placerat orci nulla pellentesque dignissim 
enim sit amet. Tellus in metus vulputate eu scelerisque felis imperdiet.`;

const args = {
  children: Array.from({ length: 5 }).map(() => <span>{lorem}</span>),
};

export default {
  title: 'Atoms / Editor / Columns',
  component: EditorColumns,
  args,
} as Meta;

export const Normal: Story<typeof args> = (props) => (
  <EditorColumns {...props} />
);
