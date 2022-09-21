import { useWindowListener } from '@decipad/react-utils';
import { last } from '@decipad/utils';
import { css } from '@emotion/react';
import { groupBy } from 'lodash';
import { ComponentProps, FC, useCallback, useMemo, useState } from 'react';
import { AutoCompleteMenuItem } from '../../atoms';
import { AutoCompleteMenuGroup } from '../../molecules';
import { cssVar, mediumShadow, white } from '../../primitives';

type AutoCompleteItem = Omit<
  ComponentProps<typeof AutoCompleteMenuItem>,
  'children'
>;

const styles = (top: boolean) =>
  css({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    overflowX: 'hidden',
    overflowY: 'auto',
    top: top ? '26px' : '0px',
    left: 0,
    userSelect: 'none',

    backgroundColor: cssVar('backgroundColor'),
    border: `1px solid ${cssVar('strongHighlightColor')}`,
    borderRadius: '0px 12px 12px 12px',
    boxShadow: `0px 3px 24px -4px ${mediumShadow.rgba}`,
    position: 'absolute',
    width: '280px',
    maxHeight: '293px',
    background: white.rgb,
    boxSizing: 'border-box',
    zIndex: 1,
  });

const mainStyles = css({
  padding: '8px',
  width: '100%',
});

export type Identifier = {
  kind: 'variable' | 'function';
  identifier: string;
  type: string;
};

export interface AutoCompleteMenuProps {
  readonly identifiers: Identifier[];
  readonly search?: string;
  readonly onExecuteItem?: (identifier: Identifier) => void;
  readonly top?: boolean;
}

export const AutoCompleteMenu = ({
  search = '',
  identifiers,
  onExecuteItem,
  top = true,
}: AutoCompleteMenuProps): ReturnType<FC> => {
  const items: ReadonlyArray<AutoCompleteItem> = useMemo(
    () =>
      identifiers
        .filter((i) => i.kind === 'variable' || i.kind === 'function')
        .map((i) => ({
          identifier: i.identifier,
          kind: i.kind,
          type: i.type,
        })),
    [identifiers]
  );

  const filteredItems = useMemo(() => {
    let matchingItems: ReadonlyArray<AutoCompleteItem> = [];

    if (/^[a-z0-9]+$/i.test(search)) {
      matchingItems = items.filter(({ identifier }) =>
        identifier.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (!matchingItems.length) {
      matchingItems = items;
    }

    return matchingItems;
  }, [search, items]);

  // AutoCompleteMenuItems do not use real browser focus, see their docs
  const [focusedItem, setFocusedItem] = useState<string>();

  const onKeyDown = useCallback(
    (event: KeyboardEvent) => {
      const itemIndex = (item: string | undefined, otherwise: number) =>
        item
          ? filteredItems.findIndex((f) => f.identifier === item)
          : otherwise;

      switch (true) {
        case event.key === 'ArrowDown' && !event.shiftKey:
          setFocusedItem((currentlyFocused) => {
            const nextItem = filteredItems[itemIndex(currentlyFocused, -1) + 1];
            return (nextItem ?? filteredItems[0]).identifier;
          });
          event.stopPropagation();
          event.preventDefault();
          break;

        case event.key === 'ArrowUp' && !event.shiftKey:
          setFocusedItem((currentlyFocused) => {
            const prevItem =
              filteredItems[
                itemIndex(currentlyFocused, filteredItems.length) - 1
              ];
            return (prevItem ?? last(filteredItems)).identifier;
          });
          event.stopPropagation();
          event.preventDefault();
          break;
      }
    },
    [filteredItems]
  );
  useWindowListener('keydown', onKeyDown, true);

  const menuGroups = groupBy(filteredItems, (item) => item.kind);

  return (
    <span css={{ position: 'relative' }} className="test-auto-complete-menu">
      <div
        contentEditable={false}
        role="menu"
        aria-orientation="vertical"
        css={styles(top)}
      >
        <div css={mainStyles}>
          {Object.values(menuGroups).map((group, i) => (
            <AutoCompleteMenuGroup
              key={i}
              title={group[0].kind === 'function' ? 'Functions' : 'Variables'}
            >
              {group.map((item) => (
                <AutoCompleteMenuItem
                  {...item}
                  key={item.identifier}
                  focused={focusedItem === item.identifier}
                  onExecute={() => onExecuteItem?.(item)}
                />
              ))}
            </AutoCompleteMenuGroup>
          ))}
        </div>
      </div>
    </span>
  );
};
