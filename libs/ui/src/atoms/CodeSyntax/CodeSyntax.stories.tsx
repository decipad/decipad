import { Meta, Story } from '@storybook/react';
import { CodeSyntax } from './CodeSyntax';

export default {
  title: 'Atoms / Editor / Inputs / Code Syntax',
  component: CodeSyntax,
} as Meta;

export const Normal: Story<typeof args> = (props) => <CodeSyntax {...props} />;
Normal.args = {
  variant: 'number',
  children: '4 * 5',
};

export const Identifier: Story<typeof args> = (props) => (
  <CodeSyntax {...props} />
);
Identifier.args = {
  variant: 'identifier',
  children: 'm/s',
};
