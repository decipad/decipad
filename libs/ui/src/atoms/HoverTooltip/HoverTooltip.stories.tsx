import { Meta, Story } from '@storybook/react';

import { HoverTooltip } from './HoverTooltip';

const args = {
  children: 'Tooltip text',
};

export default {
  title: 'Atoms / Hover Tooltip',
  component: HoverTooltip,
  args,
} as Meta;

export const Normal: Story<typeof args> = (props) => (
  <HoverTooltip
    {...props}
    trigger={<div style={{ textAlign: 'center' }}>Hover me</div>}
  />
);
