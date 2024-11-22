import { Meta, StoryFn } from '@storybook/react';

import { CalcBlock } from './CalcBlock';

export default {
  title: 'Organisms / Editor / CalcBlock',
  component: CalcBlock,
  args: {
    children: `even (n) = n mod 2 == 0
even(10)

Time = -10 days
TimeSpan = abs(Time)

InitialStakeHolders = {
  Holder = Founders.Holder
  Class = Founders.Class
  Shares = Founders.Shares
  Type = if Holder == "ESOP" then "Employee" else "Founder"
}

bar = round(Revenue / AverageOrder) per year

Quote = {
  Name = ["Bhakta Construction", "Precido Builders", "MBD Firm"],
  Price = [750 £/sqft, 900 £/sqft, 435 £/sqft]
}

range(date(2050-Jan-01) through date(2050-Dec-31)) contains date(2050-Feb-02 15:30)

if InitialStakeHolders.Holder then Foo else Bar

if false then Foo else Bara

roundown(12, 2)`,
  },
} as Meta;

export const Normal: StoryFn<typeof CalcBlock> = (props) => (
  <CalcBlock {...props} />
);

export const WithPlaceholder: StoryFn<typeof CalcBlock> = (props) => (
  <CalcBlock {...props} />
);
WithPlaceholder.args = {
  children: '',
  placeholder: 'Enter your SQL query here...',
};
