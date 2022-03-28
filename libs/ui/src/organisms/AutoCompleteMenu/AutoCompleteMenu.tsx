import { useWindowListener } from '@decipad/react-utils';
import { css } from '@emotion/react';
import { ComponentProps, FC, useCallback, useEffect, useState } from 'react';
import { AutocompleteName } from '@decipad/language';
import { useEditorState } from '@udecode/plate';
import { AutoCompleteMenuItem } from '../../atoms';
import { AutoCompleteMenuGroup } from '../../molecules';
import {
  black,
  cssVar,
  p14Regular,
  setCssVar,
  transparency,
} from '../../primitives';

const IDENTIFIER_KINDS = ['variable'] as const;
type AutoCompleteIdentifierKinds = typeof IDENTIFIER_KINDS[number];

type AutoCompleteGroup = Omit<
  ComponentProps<typeof AutoCompleteMenuGroup>,
  'children'
> & {
  readonly items: ReadonlyArray<AutoCompleteItem>;
};
type AutoCompleteItem = Omit<
  ComponentProps<typeof AutoCompleteMenuItem>,
  'focused' | 'onExecute'
> & {
  readonly kind: AutoCompleteIdentifierKinds;
};

const styles = css({
  width: 'max-content',
  display: 'grid',
  gridTemplateColumns: 'fit-content(75vw)',
  padding: '12px',

  backgroundColor: cssVar('backgroundColor'),
  border: `1px solid ${cssVar('strongHighlightColor')}`,
  borderRadius: '8px',
  boxShadow: `0px 2px 24px -4px ${transparency(black, 0.08).rgba}`,
  position: 'absolute',

  ':empty::before': {
    ...p14Regular,
    ...setCssVar('currentTextColor', cssVar('weakTextColor')),
    content: '"No matching items found"',
  },
});

interface AutoCompleteMenuProps {
  readonly identifiers: AutocompleteName[];
  readonly onExecute?: (identifier: string) => void;
  readonly search?: string;
}
export const AutoCompleteMenu = ({
  search = '',
  identifiers,
}: AutoCompleteMenuProps): ReturnType<FC> => {
  const editor = useEditorState();

  const groups: ReadonlyArray<AutoCompleteGroup> = [
    {
      title: 'Variables',
      items: identifiers
        .filter((i) => i.kind === 'variable')
        .map((i) => ({
          identifier: i.name,
          kind: 'variable',
        })),
    },
  ];
  const groupsWithItemsFiltered = groups.map(({ items, ...group }) => {
    const groupMatchesSearch = group.title
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchingItems = groupMatchesSearch
      ? items
      : items.filter(({ identifier }) =>
          [identifier].some((term) =>
            term.toLowerCase().includes(search.toLowerCase())
          )
        );
    return { ...group, matchingItems };
  });
  const matchingIdentifiers = groupsWithItemsFiltered
    .flatMap(({ matchingItems }) => matchingItems)
    .map(({ identifier }) => identifier);

  // AutoCompleteMenuItems do not use real browser focus, see their docs
  const [focusedItem, setFocusedItem] = useState<string>();
  useEffect(() => {
    setFocusedItem(undefined);
  }, [search]);

  const onKeyDown = useCallback(
    (event: KeyboardEvent) => {
      switch (true) {
        case event.key === 'ArrowDown' && !event.shiftKey:
        case event.key === 'Tab' && !event.shiftKey:
          setFocusedItem(
            matchingIdentifiers[
              (focusedItem ? matchingIdentifiers.indexOf(focusedItem) : -1) + 1
            ] ?? matchingIdentifiers[0]
          );
          event.stopPropagation();
          event.preventDefault();
          break;
        case event.key === 'ArrowUp' && !event.shiftKey:
        case event.key === 'Tab' && event.shiftKey:
          setFocusedItem(
            matchingIdentifiers[
              (focusedItem
                ? matchingIdentifiers.indexOf(focusedItem)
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

  return (
    <div role="menu" aria-orientation="vertical" css={styles}>
      {groupsWithItemsFiltered.map(({ matchingItems, ...group }, i) =>
        matchingItems.length ? (
          <AutoCompleteMenuGroup key={i} {...group}>
            {matchingItems.map(({ ...item }) => (
              <AutoCompleteMenuItem
                {...item}
                key={item.identifier}
                focused={focusedItem === item.identifier}
                onExecute={() => {
                  editor.deleteBackward('word');
                  editor.insertText(item.identifier);
                }}
              />
            ))}
          </AutoCompleteMenuGroup>
        ) : null
      )}
    </div>
  );
};
