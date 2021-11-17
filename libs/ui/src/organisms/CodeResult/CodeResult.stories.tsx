import { ComponentProps } from 'react';
import { Meta, Story } from '@storybook/react';

import { CodeResult } from './CodeResult';

export default {
  title: 'Organisms / Editor / Result',
  component: CodeResult,
  args: {
    type: {
      cellType: {
        type: 'string',
      },
      columnSize: 5,
    },
    value: ['Lorem', 'Ipsum', 'Dolor', 'Sit', 'Amet'],
  },
} as Meta;

export const Inline: Story<ComponentProps<typeof CodeResult>> = (args) => (
  <CodeResult {...args} variant="inline" />
);

export const Block: Story<ComponentProps<typeof CodeResult>> = (args) => (
  <CodeResult {...args} variant="block" />
);
