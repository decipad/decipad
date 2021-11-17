import { ComponentProps } from 'react';
import { Meta, Story } from '@storybook/react';

import { TimeUnitsResult } from './TimeUnitsResult';

export default {
  title: 'Atoms / Editor / Result / Time Units',
  component: TimeUnitsResult,
  args: {
    value: [
      ['month', 1],
      ['day', 10],
    ],
    type: {
      timeUnits: ['year', 'quarter', 'month', 'week', 'day'],
    },
  },
} as Meta;

export const Normal: Story<ComponentProps<typeof TimeUnitsResult>> = (args) => (
  <TimeUnitsResult {...args} />
);
