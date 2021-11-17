import { ComponentProps } from 'react';
import { Meta, Story } from '@storybook/react';
import { Type } from '@decipad/language';

import { NumberResult } from './NumberResult';

export default {
  title: 'Atoms / Editor / Result / Number',
  component: NumberResult,
  args: {
    value: 10,
    type: { type: 'number' },
  },
} as Meta;

export const Normal: Story<ComponentProps<typeof NumberResult>> = (args) => (
  <NumberResult {...args} />
);

export const Formatted: Story<ComponentProps<typeof NumberResult>> = (args) => (
  <NumberResult {...args} />
);
Formatted.args = {
  value: 10000,
};

export const Decimal: Story<ComponentProps<typeof NumberResult>> = (args) => (
  <NumberResult {...args} />
);
Decimal.args = {
  value: 0.1,
};

export const Unit: Story<ComponentProps<typeof NumberResult>> = (args) => (
  <NumberResult {...args} />
);
Unit.args = {
  type: {
    type: 'number',
    unit: { type: 'units' },
    toString() {
      return `bananas`;
    },
  } as Type,
};
