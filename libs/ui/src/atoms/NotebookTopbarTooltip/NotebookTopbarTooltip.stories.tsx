import { Meta, Story } from '@storybook/react';
import { Button } from '..';
import { NotebookTopbarTooltip } from './NotebookTopbarTooltip';

export default {
  title: 'Atoms / Notebook Topbar Tooltip',
  component: NotebookTopbarTooltip,
} as Meta;

export const Normal: Story = () => (
  <NotebookTopbarTooltip name="John Doe" permission="Admin">
    <div css={{ display: 'inline-block' }}>
      <Button>Hover me!</Button>
    </div>
  </NotebookTopbarTooltip>
);
