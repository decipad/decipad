import { ComponentProps } from 'react';
import { Meta, Story } from '@storybook/react';
import { noop } from '@decipad/utils';
import { HelpMenu } from './HelpMenu';

export default {
  title: 'Organisms / Help Menu',
  component: HelpMenu,
} as Meta;

const props: ComponentProps<typeof HelpMenu> = {
  discordUrl: 'discordUrl',
  docsUrl: 'docsUrl',
  releaseUrl: 'releaseUrl',
  onSelectSupport: noop,
  onSelectFeedback: noop,
};

export const Normal: Story = () => <HelpMenu {...props} />;
