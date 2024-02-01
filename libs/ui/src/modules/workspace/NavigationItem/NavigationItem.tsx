/* eslint decipad/css-prop-named-variable: 0 */
import { css } from '@emotion/react';
import { FC, ReactNode } from 'react';

import { Anchor } from '../../../utils';
import * as Collapsible from '@radix-ui/react-collapsible';

import { useEventNoEffect } from '../../../utils/useEventNoEffect';
import { NavigationList } from '..';
import * as Styled from './styles';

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
      readonly onClick?: never;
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

  if (items) {
    return (
      <Collapsible.Root asChild>
        <Styled.Container>
          <Collapsible.Trigger asChild>
            <Styled.Item>{children}</Styled.Item>
          </Collapsible.Trigger>
          <Collapsible.Content asChild>
            <NavigationList level={level + 1}>{items}</NavigationList>
          </Collapsible.Content>
        </Styled.Container>
      </Collapsible.Root>
    );
  }

  return (
    <Styled.Container>
      {onClick ? (
        <Styled.Item
          css={[{ justifyContent: 'space-between' }]}
          onClick={onButtonClick}
        >
          {children}
        </Styled.Item>
      ) : (
        <Anchor
          css={[{ justifyContent: 'space-between' }]}
          activeStyles={css([{ color: 'red' }])}
          href={href}
        >
          {children}
        </Anchor>
      )}
    </Styled.Container>
  );
};
