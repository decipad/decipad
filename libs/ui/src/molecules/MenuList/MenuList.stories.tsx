import { Meta, Story } from '@storybook/react';
import { cssVar } from '../../primitives';
import { sidePadding } from '../../storybook-utils';
import { noop } from '../../utils';
import { MenuItem, TriggerMenuItem } from '../../atoms';
import { MenuList } from './MenuList';

export default {
  title: 'Molecules / Menu List',
  decorators: [sidePadding(8)],
  component: MenuList,
} as Meta;

const icon = (
  <svg width="16" height="16" viewBox="0 0 16 16">
    <circle cx="50%" cy="50%" r="50%" fill={cssVar('currentTextColor')} />
  </svg>
);

export const Normal: Story = () => {
  return (
    <MenuList trigger={<button>Click me</button>}>
      <MenuItem onSelect={noop} icon={icon}>
        Item 1
      </MenuItem>
      <MenuList trigger={<TriggerMenuItem icon={icon}>Item 2</TriggerMenuItem>}>
        <MenuItem onSelect={noop} icon={icon}>
          Item 2.1
        </MenuItem>
        <MenuItem onSelect={noop} icon={icon}>
          Item 2.2
        </MenuItem>
      </MenuList>
    </MenuList>
  );
};
