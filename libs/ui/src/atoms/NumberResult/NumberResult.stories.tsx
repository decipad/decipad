import { Meta, Story } from '@storybook/react';
import { Type } from '@decipad/language';

import { NumberResult } from './NumberResult';

const args = {
  value: 10,
  type: { type: 'number' } as Type,
};

export default {
  title: 'Atoms / Editor / Result / Number',
  component: NumberResult,
  args,
} as Meta;

export const Normal: Story<typeof args> = (props) => (
  <NumberResult {...props} />
);

export const Formatted: Story<typeof args> = (props) => (
  <NumberResult {...props} />
);
Formatted.args = {
  value: 10000,
};

export const Decimal: Story<typeof args> = (props) => (
  <NumberResult {...props} />
);
Decimal.args = {
  value: 0.1,
};

export const Unit: Story<typeof args> = (props) => <NumberResult {...props} />;
Unit.args = {
  type: {
    type: 'number',
    unit: { type: 'units' },
    toString() {
      return `bananas`;
    },
  } as Type,
};
