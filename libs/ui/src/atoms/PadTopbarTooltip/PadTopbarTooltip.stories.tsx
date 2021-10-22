import { Meta, Story } from '@storybook/react';
import { Button } from '..';
import { PadTopbarTooltip } from './PadTopbarTooltip';

export default {
  title: 'Atoms / Pad Topbar Tooltip',
  component: PadTopbarTooltip,
} as Meta;

export const Normal: Story = () => (
  <PadTopbarTooltip name="John Doe" permission="Admin">
    <div css={{ display: 'inline-block' }}>
      <Button>Hover me!</Button>
    </div>
  </PadTopbarTooltip>
);
