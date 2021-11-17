import { ComponentProps } from 'react';
import { Meta, Story } from '@storybook/react';
import { Type } from '@decipad/language';

import { RangeResult } from './RangeResult';

export default {
  title: 'Organisms / Editor / Result / Range',
  component: RangeResult,
  args: {
    value: [1, 10],
    type: { rangeOf: { type: 'number' } as Type },
  },
} as Meta;

export const Normal: Story<ComponentProps<typeof RangeResult>> = (args) => (
  <RangeResult {...args} />
);
