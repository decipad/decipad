import { Meta, StoryFn } from '@storybook/react';

import { CalcBlock } from './CalcBlock';

export default {
  title: 'Organisms / Editor / CalcBlock',
  component: CalcBlock,
  args: {
    children: ``,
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
