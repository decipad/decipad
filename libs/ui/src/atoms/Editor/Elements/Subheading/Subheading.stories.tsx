import { Meta, Story } from '@storybook/react';
import { SubheadingElement } from './Subheading';

export default {
  title: 'Legacy/Editor/Elements/Subheading',
  component: SubheadingElement,
  args: {
    children: 'Subheading Element',
  },
} as Meta;

interface ArgsType {
  children: string;
}

export const Subheading: Story<ArgsType> = (args) => (
  <SubheadingElement data-slate-leaf={true} data-slate-node="element">
    {args.children}
  </SubheadingElement>
);
