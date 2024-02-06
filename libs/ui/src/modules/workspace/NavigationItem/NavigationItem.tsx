/* eslint decipad/css-prop-named-variable: 0 */
import { FC, ReactNode, useState } from 'react';

import * as Collapsible from '@radix-ui/react-collapsible';

import { useEventNoEffect } from '../../../utils/useEventNoEffect';
import { NavigationList } from '../NavigationList/NavigationList';
import * as Styled from './styles';
import { noop } from '@decipad/utils';

export type NavigationItemProps = {
  readonly children: ReactNode | ReactNode[];
  readonly level?: number;
} & (
  | {
      readonly items?: never;
      readonly isActive?: boolean;
      readonly href: string;
      readonly onClick?: never;
    }
  | {
      readonly items?: never;
      readonly isActive?: boolean;
      readonly href?: never;
      readonly onClick: () => void;
    }
  | {
      readonly items: ReactNode;
      readonly isActive?: never;
      readonly href?: never;
      readonly onClick?: () => void;
    }
);

export const NavigationItem = ({
  children,
  items,
  isActive = false,
  href,
  onClick,
  level = 0,
}: NavigationItemProps): ReturnType<FC> => {
  const onButtonClick = useEventNoEffect(onClick);

  const [open, setOpen] = useState(false);

  if (items) {
    return (
      <Collapsible.Root asChild open={open} onOpenChange={setOpen}>
        <Styled.CollapsibleContainer>
          <Collapsible.Trigger asChild>
            <Styled.ItemButton onClick={onClick ?? noop} isActive={open}>
              {children}
            </Styled.ItemButton>
          </Collapsible.Trigger>
          <Collapsible.Content asChild>
            <NavigationList level={level + 1}>{items}</NavigationList>
          </Collapsible.Content>
        </Styled.CollapsibleContainer>
      </Collapsible.Root>
    );
  }

  if (onClick) {
    return (
      <Styled.ItemButton onClick={onButtonClick} isActive={isActive}>
        {children}
      </Styled.ItemButton>
    );
  }

  return <Styled.ItemAnchor href={href}>{children}</Styled.ItemAnchor>;
};
