import { css } from '@emotion/react';
import { ReactNode, Children, FC } from 'react';
import { isElement } from 'react-is';
import {
  Content as MenuContent,
  Root as MenuRoot,
  Trigger as MenuTrigger,
  DropdownMenuContentProps,
  DropdownMenuProps,
} from '@radix-ui/react-dropdown-menu';

import { MenuItem, TriggerMenuItem } from '../../atoms';
import { grey200, grey300, transparency, white } from '../../primitives';

const shadow1 = transparency(grey300, 0.02).rgba;
const shadow2 = transparency(grey300, 0.08).rgba;
const styles = css({
  backgroundColor: white.rgb,
  boxShadow: `0px 1px 2px ${shadow1}, 0px 2px 12px ${shadow2}`,
  border: `1px solid ${grey200.rgb}`,
  borderRadius: '8px',
  padding: '6px',
  minWidth: '180px',
  width: '100%',
});

interface MenuListProps
  extends Pick<
      DropdownMenuContentProps,
      'align' | 'alignOffset' | 'side' | 'sideOffset'
    >,
    Pick<DropdownMenuProps, 'open' | 'defaultOpen'> {
  readonly children?: ReactNode;
  readonly trigger: ReactNode;
}

export const MenuList = ({
  align = 'end',
  alignOffset,
  children,
  defaultOpen,
  open,
  side = 'bottom',
  sideOffset,
  trigger,
}: MenuListProps): ReturnType<FC> => {
  return (
    <MenuRoot open={open} defaultOpen={defaultOpen}>
      {isElement(trigger) && trigger.type === TriggerMenuItem ? (
        trigger
      ) : (
        <MenuTrigger asChild>{trigger}</MenuTrigger>
      )}
      <MenuContent
        css={styles}
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
      >
        {Children.map(children, (child) => {
          if (child == null) {
            return null;
          }
          if (
            isElement(child) &&
            (child.type === MenuItem || child.type === MenuList)
          ) {
            return child;
          }
          console.error('Received child that is not a navigation item', child);
          throw new Error('Expected all children to be navigation items');
        })}
      </MenuContent>
    </MenuRoot>
  );
};
