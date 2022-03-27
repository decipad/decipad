import { useWindowListener } from '@decipad/react-utils';
import { css } from '@emotion/react';
import { ComponentProps, FC, useCallback, useEffect, useState } from 'react';
import { AutoCompleteMenuItem } from '../../atoms';
import { Placeholder } from '../../icons';
import { AutoCompleteMenuGroup } from '../../molecules';
import {
  black,
  cssVar,
  p14Regular,
  setCssVar,
  transparency,
} from '../../primitives';
import { AutocompleteName } from '@decipad/language';
import { Editor } from 'slate';
import { useEditorState } from '@udecode/plate';

const SLASH_COMMANDS = [
  'calculation-block',
  'input',
  'table',
  'plot',
  'heading1',
  'heading2',
  'import',
] as const;
type SlashCommand = typeof SLASH_COMMANDS[number];

type AutoCompleteGroup = Omit<
  ComponentProps<typeof AutoCompleteMenuGroup>,
  'children'
> & {
  readonly items: ReadonlyArray<AutoCompleteItem>;
};
type AutoCompleteItem = Omit<
  ComponentProps<typeof AutoCompleteMenuItem>,
  'focused' | 'onExecute'
>;



const groups: ReadonlyArray<AutoCompleteGroup> = [
  {
    title: 'Variables',
    items: [
      {identifier: 'TestVar1', icon: <Placeholder />}
    ],
  }, {
    title: 'Custom functions',
    items: [
      {identifier: 'UmaFuncao', icon: <Placeholder />}
    ]
  }, {
    title: 'Formulas',
    items: [
      {identifier: 'average(', icon: <Placeholder />}
    ],
  },
];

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
  identifiers
}: AutoCompleteMenuProps): ReturnType<FC> => {
  const editor = useEditorState();

  const groups = [{
    title: 'Variables',
    items: identifiers.map(i => ({
      identifier: i.name,
      icon: <Placeholder />
    }))
  }];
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
  const matchingItems = groupsWithItemsFiltered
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
            matchingItems[
              (focusedItem ? matchingItems.indexOf(focusedItem) : -1) +
                1
            ] ?? matchingItems[0]
          );
          event.stopPropagation();
          event.preventDefault();
          break;
        case event.key === 'ArrowUp' && !event.shiftKey:
        case event.key === 'Tab' && event.shiftKey:
          setFocusedItem(
            matchingItems[
              (focusedItem
                ? matchingItems.indexOf(focusedItem)
                : matchingItems.length) - 1
            ] ?? matchingItems.slice(-1)[0]
          );
          event.stopPropagation();
          event.preventDefault();
          break;
      }
    },
    [focusedItem, matchingItems]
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
