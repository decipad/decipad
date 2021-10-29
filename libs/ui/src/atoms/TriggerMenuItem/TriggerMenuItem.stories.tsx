import { Meta, Story } from '@storybook/react';
import { cssVar } from '../../primitives';
import { sidePadding } from '../../storybook-utils';
import { MenuList } from '../../molecules';
import { TriggerMenuItem } from './TriggerMenuItem';

interface Args {
  children: string;
}

export default {
  title: 'Atoms / Trigger Menu Item',
  component: TriggerMenuItem,
  decorators: [sidePadding(8)],
  args: {
    children: 'Text',
  },
} as Meta<Args>;

export const TextOnly: Story<Args> = (args) => (
  <MenuList defaultOpen open trigger={<span></span>}>
    <MenuList open={false} trigger={<TriggerMenuItem {...args} />}></MenuList>
  </MenuList>
);
export const Icon: Story<Args> = (args) => (
  <MenuList defaultOpen open trigger={<span></span>}>
    <MenuList
      open={false}
      trigger={
        <TriggerMenuItem
          icon={
            <svg viewBox="0 0 16 16">
              <circle
                cx="50%"
                cy="50%"
                r="50%"
                fill={cssVar('currentTextColor')}
              />
            </svg>
          }
          {...args}
        />
      }
    ></MenuList>
  </MenuList>
);
