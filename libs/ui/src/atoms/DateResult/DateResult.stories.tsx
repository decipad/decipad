import { ComponentProps } from 'react';
import { Meta, Story } from '@storybook/react';
import { Type } from '@decipad/language';

import { DateResult } from './DateResult';

export default {
  title: 'Atoms / Editor / Result / Date',
  component: DateResult,
  args: {
    value: 1609459200000,
    type: { date: 'day' },
  },
} as Meta;

export const Normal: Story<ComponentProps<typeof DateResult>> = (args) => (
  <DateResult {...args} />
);

export const Month: Story<ComponentProps<typeof DateResult>> = (args) => (
  <DateResult {...args} />
);
Month.args = {
  type: { date: 'month' } as Type,
};

export const Year: Story<ComponentProps<typeof DateResult>> = (args) => (
  <DateResult {...args} />
);
Year.args = {
  type: { date: 'year' } as Type,
};

export const Time: Story<ComponentProps<typeof DateResult>> = (args) => (
  <DateResult {...args} />
);
Time.args = {
  type: { date: 'time' } as Type,
};
