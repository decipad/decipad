import { ComponentProps } from 'react';
import { Meta, Story } from '@storybook/react';

import { InlineCodeResult } from './InlineCodeResult';

export default {
  title: 'Organisms / Editor / Result / Inline',
  component: InlineCodeResult,
  args: {
    statement: {
      type: 'column',
    },
    type: {
      cellType: {
        type: 'string',
      },
      columnSize: 5,
    },
    value: ['Lorem', 'Ipsum', 'Dolor', 'Sit', 'Amet'],
  },
} as Meta;

export const Normal: Story<ComponentProps<typeof InlineCodeResult>> = (
  args
) => <InlineCodeResult {...args} />;
