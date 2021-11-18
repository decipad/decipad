import { Meta, Story } from '@storybook/react';
import { Type } from '@decipad/language';

import { DateResult } from './DateResult';

const args = {
  value: new Date('2021-01-01').getTime(),
  type: { date: 'day' } as Type,
};

export default {
  title: 'Atoms / Editor / Result / Date',
  component: DateResult,
  args,
} as Meta;

export const Normal: Story<typeof args> = (props) => <DateResult {...props} />;

export const Month: Story<typeof args> = (props) => <DateResult {...props} />;
Month.args = {
  type: { date: 'month' } as Type,
};

export const Year: Story<typeof args> = (props) => <DateResult {...props} />;
Year.args = {
  type: { date: 'year' } as Type,
};

export const Time: Story<typeof args> = (props) => <DateResult {...props} />;
Time.args = {
  type: { date: 'time' } as Type,
};
