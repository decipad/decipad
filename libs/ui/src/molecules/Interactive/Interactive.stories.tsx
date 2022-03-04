import { Meta, Story } from '@storybook/react';
import { padding } from '../../storybook-utils';
import { Interactive } from './Interactive';

const defaultArgs = {
  children: 'Interactive element here',
};

export default {
  title: 'Molecules / Editor / Interactive',
  component: Interactive,
  decorators: [padding(10)],
} as Meta;

export const Normal: Story<typeof defaultArgs> = (props) => (
  <Interactive {...props} />
);
Normal.args = defaultArgs;

const withNameArgs = { ...defaultArgs, name: 'DiscountRate' };
export const WithName: Story<typeof withNameArgs> = (props) => (
  <Interactive {...props} />
);
WithName.args = withNameArgs;

const withReadOnlyArgs = {
  ...defaultArgs,
  name: 'DiscountRate',
  unit: 'percent',
  readOnly: true,
  value: '5',
};
export const ReadOnly: Story<typeof withReadOnlyArgs> = (props) => (
  <Interactive {...props} />
);
ReadOnly.args = withReadOnlyArgs;
