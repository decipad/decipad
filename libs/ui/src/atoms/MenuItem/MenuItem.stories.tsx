import { Meta, Story } from '@storybook/react';
import { cssVar } from '../../primitives';
import { sidePadding } from '../../storybook-utils';
import { noop } from '../../utils';
import { MenuList } from '../../molecules';
import { MenuItem } from './MenuItem';

interface Args {
  children: string;
}

export default {
  title: 'Atoms / Menu Item',
  component: MenuItem,
  decorators: [sidePadding(8)],
  args: {
    children: 'Text',
  },
} as Meta<Args>;

export const TextOnly: Story<Args> = (args) => (
  <MenuList defaultOpen open trigger={<span></span>}>
    <MenuItem onSelect={noop} {...args} />
  </MenuList>
);
export const Icon: Story<Args> = (args) => (
  <MenuList defaultOpen open trigger={<span></span>}>
    <MenuItem
      onSelect={noop}
      icon={
        <svg width="16" height="16" viewBox="0 0 16 16">
          <circle cx="50%" cy="50%" r="50%" fill={cssVar('currentTextColor')} />
        </svg>
      }
      {...args}
    />
  </MenuList>
);
