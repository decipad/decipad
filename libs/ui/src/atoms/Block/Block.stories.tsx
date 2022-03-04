import { Meta, Story } from '@storybook/react';
import { Block } from './Block';

const args = {
  children: 'Text',
};

export default {
  title: 'Atoms / Block',
  component: Block,
  args,
} as Meta;

const withBlockQuotePaddingArgs = { blockKind: 'blockquote' } as const;
export const WithBlockQuotePadding: Story<typeof withBlockQuotePaddingArgs> = (
  props
) => <Block {...props} />;
WithBlockQuotePadding.args = withBlockQuotePaddingArgs;

const withCodeBlockPaddingArgs = { blockKind: 'codeBlock' } as const;
export const WithCodeBlockPadding: Story<typeof withCodeBlockPaddingArgs> = (
  props
) => <Block {...props} />;
WithCodeBlockPadding.args = withCodeBlockPaddingArgs;

const withEditorTablePaddingArgs = { blockKind: 'editorTable' } as const;
export const WithEditorTablePadding: Story<typeof withEditorTablePaddingArgs> =
  (props) => <Block {...props} />;
WithEditorTablePadding.args = withEditorTablePaddingArgs;

const withHeading1PaddingArgs = { blockKind: 'heading1' } as const;
export const WithHeading1Padding: Story<typeof withHeading1PaddingArgs> = (
  props
) => <Block {...props} />;
WithHeading1Padding.args = withHeading1PaddingArgs;

const withHeading2PaddingArgs = { blockKind: 'heading2' } as const;
export const WithHeading2Padding: Story<typeof withHeading2PaddingArgs> = (
  props
) => <Block {...props} />;
WithHeading2Padding.args = withHeading2PaddingArgs;

const withListPaddingArgs = { blockKind: 'list' } as const;
export const WithListPadding: Story<typeof withListPaddingArgs> = (props) => (
  <Block {...props} />
);
WithListPadding.args = withListPaddingArgs;

const withParagraphPaddingArgs = { blockKind: 'paragraph' } as const;
export const WithParagraphPadding: Story<typeof withParagraphPaddingArgs> = (
  props
) => <Block {...props} />;
WithParagraphPadding.args = withParagraphPaddingArgs;
