import { Meta, Story } from '@storybook/react';

import { CodeSyntaxErrorHighlight } from './CodeSyntaxErrorHighlight';

export default {
  title: 'Molecules / Editor / Syntax / Error Highlight',
  component: CodeSyntaxErrorHighlight,
} as Meta;

export const Normal: Story = () => (
  <>
    <span>[1, 2, 3]</span>
    <CodeSyntaxErrorHighlight kind="never-opened">]</CodeSyntaxErrorHighlight>
  </>
);
