import { Meta, Story } from '@storybook/react';
import { ComponentProps } from 'react';
import { getIcon } from '../../icons/icons';
import { IconPopover } from './IconPopover';

const trigger = <span>{getIcon('Refresh')}</span>;

const args: ComponentProps<typeof IconPopover> = {
  initialColor: 'Sun',
  initialIcon: 'Spider',
  trigger,
};

export default {
  title: 'Organisms / Editor Icon Popover',
  component: IconPopover,
  args,
} as Meta<typeof args>;

export const Normal: Story<typeof args> = (props) => <IconPopover {...props} />;
