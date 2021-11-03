import { ComponentProps } from 'react';
import { Meta, Story } from '@storybook/react';

import { AddTableRowButton } from './AddTableRowButton';
import { noop } from '../../utils';

export default {
  title: 'Molecules / Add TableRow Button',
  component: AddTableRowButton,
  args: {
    colSpan: 1,
    onAddRow: noop,
  },
} as Meta;

export const Normal: Story<ComponentProps<typeof AddTableRowButton>> = (
  args
) => <AddTableRowButton {...args} />;
