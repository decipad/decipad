import { ClientEventsContext } from '@decipad/client-events';
import { useWindowListener } from '@decipad/react-utils';
import { css } from '@emotion/react';
import { dequal } from 'dequal';
import {
  ComponentProps,
  FC,
  useCallback,
  useEffect,
  useMemo,
  useState,
  useContext,
} from 'react';
import Fuse from 'fuse.js';
import { docs } from '@decipad/routing';
import { Link, AutoCompleteMenuItem } from '../../atoms';
import { AutoCompleteMenuGroup } from '../../molecules';
import { cssVar, mediumShadow, p10Medium, setCssVar } from '../../primitives';

import { AutoCompleteMenuFormulaTooltip } from '../../atoms/AutoCompleteMenuFormulaTooltip/AutoCompleteMenuIFormulaTooltip';
import { ArrowDiagonalTopRight } from '../../icons/ArrowDiagonalTopRight/ArrowDiagonalTopRight';

type AutoCompleteGroup = Omit<
  ComponentProps<typeof AutoCompleteMenuGroup>,
  'children'
> & {
  readonly items: ReadonlyArray<Identifier>;
};

const hotKeyStyle = css({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  lineHeight: '1.5',
  boxSizing: 'border-box',
  borderRadius: '6px',
  padding: '0 4px',
  border: `1px ${cssVar('strongerHighlightColor')} solid`,
  backgroundColor: cssVar('backgroundColor'),
  color: cssVar('weakTextColor'),
});

const exploreDocsLinkIconStyles = css({
  display: 'flex',
  alignItems: 'center',
  float: 'right',
  borderRadius: '4px',
  height: '15px',
  width: '20px',
  padding: '12px 0px 5px 3px',
  marginLeft: 'auto',
  svg: {
    width: '10px',
    height: '10px',
  },
});

const footerStyles = css(
  p10Medium,
  {
    padding: '2px 0px 4px 6px',
    width: '100%',
    bottom: '0px',
    height: '26px',
    lineHeight: '24px',
    background: cssVar('highlightColor'),
    boxShadow: `0px -1px 0px ${cssVar('borderColor')}`,
    margin: '0px 0px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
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
    borderRadius: '10px',
    boxShadow: `0px 3px 24px -4px ${mediumShadow.rgba}`,
    position: 'absolute',
    boxSizing: 'border-box',
    zIndex: 2,
  });

const mainStyles = css({
  padding: '3px',
  width: '200px',
});

export type Identifier = {
  kind: 'variable' | 'function';
  identifier: string;
  blockId?: string;
  type: string;
  editing?: boolean;
  focused?: boolean;
  explanation?: string;
  syntax?: string;
  example?: string;
  formulaGroup?: string;
};

export interface AutoCompleteMenuProps {
  readonly identifiers: Identifier[];
  readonly search?: string;
  readonly onExecuteItem?: (identifier: Identifier) => void;
  readonly top?: boolean;
  readonly result?: string | null;
}

interface SearchGroup {
  group: AutoCompleteGroup;
  index: Fuse<Identifier>;
}

interface SearchResultGroup {
  group: AutoCompleteGroup;
  items: AutoCompleteGroup['items'];
}

type ItemBlockId = {
  identifier: string;
  blockId?: string;
};

const groupItems = (g: AutoCompleteGroup) => g.items;

const matchBlockIdOrIdentifier = (
  a: ItemBlockId,
  b: ItemBlockId | undefined
) => {
  if (a.blockId && b?.blockId) {
    return a.blockId === b.blockId;
  }
  return a.identifier === b?.identifier;
};

/**
 * Currently disabling react exaustive deps because this logic needs to be refactored,
 * into smaller hooks.
 */
export const AutoCompleteMenu = ({
  search = '',
  identifiers,
  onExecuteItem,
  top = true,
  result = '',
}: AutoCompleteMenuProps): ReturnType<FC> => {
  const clientEvent = useContext(ClientEventsContext);
  const isResult = result !== '';
  const groups: ReadonlyArray<AutoCompleteGroup> = useMemo(
    () => [
      {
        title: 'Variables',
        items: identifiers
          .filter((i) => i.kind === 'variable' || i.kind === 'function')
          .map((i) => ({
            identifier: i.identifier,
            explanation: i.explanation,
            syntax: i.syntax,
            example: i.example,
            formulaGroup: i.formulaGroup,
            blockId: i.blockId,
            kind: 'variable' as const,
            type: i.type,
            focused:
              isResult && i.kind === 'variable' && i.identifier === result,
          })),
      },
    ],
    [identifiers, isResult, result]
  );

  const searchGroups = useMemo(
    () =>
      !!search &&
      groups.map(
        (group): SearchGroup => ({
          group,
          index: new Fuse(group.items, {
            keys: [
              'identifier',
              'explanation',
              'syntax',
              'example',
              'formulaGroup',
            ],
            isCaseSensitive: false,
            shouldSort: true,
          }),
        })
      ),
    [groups, search]
  );

  const groupsWithItemsFiltered = useMemo(
    () =>
      (searchGroups &&
        searchGroups?.map(
          (searchGroup): SearchResultGroup => ({
            group: searchGroup.group,
            items: searchGroup.index.search(search).map(({ item }) => item),
          })
        )) ||
      groups,
    [groups, search, searchGroups]
  );

  const [matchingIdentifiers, setMathingIdentifiers] = useState(
    groupsWithItemsFiltered
      .flatMap(groupItems)
      .map(({ identifier, blockId }) => ({ identifier, blockId }))
  );

  useEffect(() => {
    setMathingIdentifiers((old) => {
      const newMatching = groupsWithItemsFiltered
        .flatMap(groupItems)
        .map(({ identifier, blockId }) => ({ identifier, blockId }));
      if (dequal(old, newMatching)) return old;
      return newMatching;
    });
  }, [search, groupsWithItemsFiltered]);

  // AutoCompleteMenuItems do not use real browser focus, see their docs
  const [focusedItem, setFocusedItem] = useState<ItemBlockId>();
  const [hovoredItem, setHoveredItem] = useState<Identifier>();

  const onMouseLeave = useCallback(() => {
    setHoveredItem(
      groupsWithItemsFiltered
        .flatMap(groupItems)
        .find((item) => item.identifier === focusedItem?.identifier)
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const allItems = groupsWithItemsFiltered.flatMap(groupItems);
  const onKeyDown = useCallback(
    (event: KeyboardEvent) => {
      switch (true) {
        case event.key === 'ArrowDown' && !event.shiftKey:
          const newFocusedItemUp =
            matchingIdentifiers[
              (focusedItem
                ? matchingIdentifiers.findIndex((elem) =>
                    matchBlockIdOrIdentifier(elem, focusedItem)
                  )
                : -1) + 1
            ] ?? matchingIdentifiers[0];
          setFocusedItem(newFocusedItemUp);
          setHoveredItem(
            groupsWithItemsFiltered
              .flatMap(groupItems)
              .find((item) => item.identifier === newFocusedItemUp?.identifier)
          );
          event.stopPropagation();
          event.preventDefault();
          break;
        case event.key === 'ArrowUp' && !event.shiftKey:
          const newFocusedItemDown =
            matchingIdentifiers[
              (focusedItem
                ? matchingIdentifiers.findIndex((elem) =>
                    matchBlockIdOrIdentifier(elem, focusedItem)
                  )
                : matchingIdentifiers.length) - 1
            ] ?? matchingIdentifiers.slice(-1)[0];
          setFocusedItem(newFocusedItemDown);
          setHoveredItem(
            groupsWithItemsFiltered
              .flatMap(groupItems)
              .find(
                (item) => item.identifier === newFocusedItemDown?.identifier
              )
          );
          event.stopPropagation();
          event.preventDefault();
          break;
        default:
          if (hovoredItem?.explanation) {
            setHoveredItem(
              groupsWithItemsFiltered
                .flatMap(groupItems)
                .find((item) => item.identifier === focusedItem?.identifier)
            );
          }
          break;
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [focusedItem, matchingIdentifiers, groupsWithItemsFiltered]
  );
  useWindowListener('keydown', onKeyDown, true);

  useEffect(() => {
    if (matchingIdentifiers.length > 0 && !isResult) {
      setFocusedItem(matchingIdentifiers[0]);
      if (hovoredItem?.explanation) {
        setHoveredItem(
          groupsWithItemsFiltered
            .flatMap(groupItems)
            .find(
              (item) => item.identifier === matchingIdentifiers[0]?.identifier
            )
        );
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isResult, matchingIdentifiers]);

  if (allItems.length === 0) {
    return null;
  }

  return (
    <span
      css={{ position: 'relative', zIndex: 3 }}
      className="test-auto-complete-menu"
      onMouseLeave={onMouseLeave}
    >
      <div
        contentEditable={false}
        role="menu"
        aria-orientation="vertical"
        css={[styles(top), isResult && resultStyles]}
      >
        <div
          style={{
            display: 'flex',
            maxHeight: '166px',
          }}
        >
          <div
            css={[
              mainStyles,
              allItems.length > 5 && {
                maxHeight: '166px',
                overflowY: 'scroll',
              },
            ]}
          >
            {groupsWithItemsFiltered.map(
              ({ items, ...group }, i) =>
                items.length && (
                  <AutoCompleteMenuGroup key={i} {...group}>
                    {items.map(({ ...item }) => (
                      <AutoCompleteMenuItem
                        {...item}
                        key={item.blockId ?? item.identifier}
                        focused={
                          matchBlockIdOrIdentifier(item, focusedItem) ||
                          item.focused
                        }
                        onExecute={() => {
                          onExecuteItem?.(item);
                        }}
                        onHover={() => setHoveredItem(item)}
                      />
                    ))}
                  </AutoCompleteMenuGroup>
                )
            )}
          </div>
          {hovoredItem?.explanation && (
            <AutoCompleteMenuFormulaTooltip
              explanation={hovoredItem?.explanation}
              syntax={hovoredItem?.syntax}
              example={hovoredItem?.example}
              formulaGroup={hovoredItem?.formulaGroup}
            />
          )}
        </div>
        <div css={footerStyles} data-testid="autocomplete-tooltip">
          <span>
            <span css={hotKeyStyle}>{isResult ? 'Enter' : 'Esc'}</span> to
            {isResult ? ' select' : ' dismiss'}
          </span>
          {hovoredItem?.explanation !== undefined && (
            <Link
              href={docs({}).page({ name: 'formulas' }).$}
              onClick={() =>
                clientEvent({
                  type: 'action',
                  action: 'visit docs',
                  props: {
                    source: 'Autocomplete Menu',
                  },
                })
              }
            >
              <span style={{ cursor: 'pointer' }}>
                Explore Docs{' '}
                <span css={exploreDocsLinkIconStyles}>
                  <ArrowDiagonalTopRight />
                </span>
              </span>
            </Link>
          )}
        </div>
      </div>
    </span>
  );
};
