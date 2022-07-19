import { Meta, Story } from '@storybook/react';
import { ErrorBlock, ErrorBlockProps } from './ErrorBlock';

export default {
  title: 'Organisms / UI / ErrorBlock',
  component: ErrorBlock,
  args: {
    errorRef: 'Error Ref',
  },
} as Meta<ErrorBlockProps>;

export const Normal: Story<ErrorBlockProps> = (args) => (
  <ErrorBlock {...args} />
);
