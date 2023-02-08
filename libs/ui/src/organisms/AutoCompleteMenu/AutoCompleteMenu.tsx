import { useWindowListener } from '@decipad/react-utils';
import { css } from '@emotion/react';
import {
  ComponentProps,
  FC,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { AutoCompleteMenuItem } from '../../atoms';
import { AutoCompleteMenuGroup } from '../../molecules';
import { cssVar, mediumShadow, p13Medium, setCssVar } from '../../primitives';
import { groupIdentifiers } from './groupIdentifiers';

export type AutoCompleteGroup = Omit<
  ComponentProps<typeof AutoCompleteMenuGroup>,
  'children'
> & {
  readonly items: ReadonlyArray<Identifier>;
};

const hotKeyStyle = css({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',

  boxSizing: 'border-box',
  borderRadius: '6px',
  padding: '0 6px',
  border: `1px ${cssVar('strongerHighlightColor')} solid`,
  backgroundColor: cssVar('backgroundColor'),
  color: cssVar('weakTextColor'),
});

const footerStyles = css(
  p13Medium,
  {
    padding: '6px 0px 8px 16px',
    width: '100%',
    bottom: '0px',
    height: '32px',
    lineHeight: '24px',
    background: cssVar('highlightColor'),
    boxShadow: `0px -1px 0px ${cssVar('borderColor')}`,
    margin: '0px 0px',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  setCssVar('currentTextColor', cssVar('weakTextColor'))
);

const resultStyles = css({
  display: 'block',
  maxWidth: '244px',
  minWidth: '149px',
  marginTop: '8px',
});

const styles = (top: boolean) =>
  css({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    overflowX: 'hidden',
    top: top ? '26px' : '0px',
    left: 0,
    userSelect: 'none',

    backgroundColor: cssVar('backgroundColor'),
    border: `1px solid ${cssVar('borderColor')}`,
    borderRadius: '12px',
    boxShadow: `0px 3px 24px -4px ${mediumShadow.rgba}`,
    position: 'absolute',
    width: '280px',
    boxSizing: 'border-box',
    zIndex: 2,
  });

const mainStyles = css({
  padding: '6px',
  width: '100%',
});

export type Identifier = {
  kind: 'variable' | 'function' | 'column';
  identifier: string;
  blockId?: string;
  type: string;
  inTable?: string;
  editing?: boolean;
  focused?: boolean;
};

export interface AutoCompleteMenuProps {
  readonly isInTable?: string;
  readonly identifiers: Identifier[];
  readonly search?: string;
  readonly onExecuteItem?: (identifier: Identifier) => void;
  readonly top?: boolean;
  readonly result?: string | null;
}

type ItemBlockId = {
  identifier: string;
  blockId?: string;
};

const matchBlockIdOrIdentifier = (
  a: ItemBlockId,
  b: ItemBlockId | undefined
) => {
  if (a.blockId && b?.blockId) {
    return a.blockId === b.blockId;
  }
  return a.identifier === b?.identifier;
};

export const AutoCompleteMenu = ({
  isInTable = '',
  search = '',
  identifiers,
  onExecuteItem,
  top = true,
  result = '',
}: AutoCompleteMenuProps): ReturnType<FC> => {
  const isResult = result !== '';
  const groups: ReadonlyArray<AutoCompleteGroup> = useMemo(() => {
    return groupIdentifiers(identifiers, isResult, result, isInTable);
  }, [identifiers, isResult, result, isInTable]);

  const groupsWithItemsFiltered = useMemo(
    () =>
      groups.flatMap(({ items, ...group }) => {
        const matchingItems = items.filter(({ identifier }) =>
          identifier.toLowerCase().includes(search.toLowerCase())
        );
        return matchingItems.length === 0 ? [] : [{ matchingItems, ...group }];
      }),
    [search, groups]
  );

  const matchingIdentifiers = useMemo(
    () =>
      groupsWithItemsFiltered
        .flatMap(({ matchingItems }) => matchingItems)
        .map(({ identifier, blockId }) => ({ identifier, blockId })),
    [groupsWithItemsFiltered]
  );

  // AutoCompleteMenuItems do not use real browser focus, see their docs
  const [focusedItem, setFocusedItem] = useState<ItemBlockId>();

  const allItems = groupsWithItemsFiltered.flatMap((g) => g.matchingItems);

  const onKeyDown = useCallback(
    (event: KeyboardEvent) => {
      switch (true) {
        case event.key === 'ArrowDown' && !event.shiftKey:
          const newFocusedItem =
            matchingIdentifiers[
              (focusedItem
                ? matchingIdentifiers.findIndex((elem) =>
                    matchBlockIdOrIdentifier(elem, focusedItem)
                  )
                : -1) + 1
            ] ?? matchingIdentifiers[0];
          setFocusedItem(newFocusedItem);
          event.stopPropagation();
          event.preventDefault();
          break;
        case event.key === 'ArrowUp' && !event.shiftKey:
          setFocusedItem(
            matchingIdentifiers[
              (focusedItem
                ? matchingIdentifiers.findIndex((elem) =>
                    matchBlockIdOrIdentifier(elem, focusedItem)
                  )
                : matchingIdentifiers.length) - 1
            ] ?? matchingIdentifiers.slice(-1)[0]
          );
          event.stopPropagation();
          event.preventDefault();
          break;
      }
    },
    [focusedItem, matchingIdentifiers]
  );
  useWindowListener('keydown', onKeyDown, true);

  useEffect(() => {
    if (matchingIdentifiers.length > 0 && !isResult) {
      setFocusedItem(matchingIdentifiers[0]);
    }
  }, [isResult, matchingIdentifiers]);

  return allItems.length ? (
    <span
      css={{ position: 'relative', zIndex: 3 }}
      className="test-auto-complete-menu"
    >
      <div
        contentEditable={false}
        role="menu"
        aria-orientation="vertical"
        css={[styles(top), isResult && resultStyles]}
      >
        <div
          css={[
            mainStyles,
            allItems.length > 5 && {
              height: '200px',
              overflowY: 'scroll',
            },
          ]}
        >
          {groupsWithItemsFiltered.map(({ matchingItems, ...group }, i) =>
            matchingItems.length ? (
              <AutoCompleteMenuGroup
                key={i}
                {...group}
                isOnlyGroup={groupsWithItemsFiltered.length === 1}
              >
                {matchingItems.map(({ ...item }) => (
                  <AutoCompleteMenuItem
                    {...item}
                    key={item.blockId ?? item.identifier}
                    focused={
                      matchBlockIdOrIdentifier(item, focusedItem) ||
                      item.focused
                    }
                    onExecute={() => onExecuteItem?.(item)}
                  />
                ))}
              </AutoCompleteMenuGroup>
            ) : null
          )}
        </div>
        <div css={footerStyles} data-testid="autocomplete-tooltip">
          Press <span css={hotKeyStyle}>{isResult ? 'Enter' : 'Esc'}</span> to
          {isResult ? ' select' : ' dismiss'}
        </div>
      </div>
    </span>
  ) : null;
};
