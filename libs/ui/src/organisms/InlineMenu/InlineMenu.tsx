import { useWindowListener } from '@decipad/react-utils';
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import cssVars from 'css-vars-ponyfill';
import { ComponentProps, FC, useCallback, useEffect, useState } from 'react';
import { InlineMenuItem } from '../../atoms';
import { InlineMenuGroup } from '../../molecules';
import {
  black,
  blue200,
  blue500,
  brand500,
  brand900,
  cssVar,
  offBlack,
  p14Regular,
  pink200,
  setCssVar,
  transparency,
} from '../../primitives';

const styles = (overflow: boolean, empty: boolean) =>
  css({
    gridTemplateColumns: 'repeat(4, 1fr)',
    gridColumnGap: 60,
    padding: 16,
    transition: 'all 0.5s ease-in-out',
    ...(!overflow
      && {
          boxShadow: `10px -2px 11px 0px #DDDDDD`,
          height: '60vh',
          width: '100vw',
          paddingLeft: 200,
          paddingRight: 200,
          position: 'fixed',
          zIndex: 10000,
          backgroundColor: cssVar('backgroundColor'),
          bottom: empty ? '5vh' : '-55vh',
          left: 0,
          transition: 'all 0.5s ease-in-out',
          ...(!empty && {
            ':hover': {
              bottom: '-20vh',
            },
          }),
        }
    ),
    ...(overflow && {
      maxWidth: '80vw',
      maxHeight: '40vh',
      overflowX: 'hidden',
      overflowY: 'scroll',
      gridTemplateColumns: 'fit-content(75vw)',
      backgroundColor: cssVar('backgroundColor'),
      border: `1px solid ${cssVar('strongHighlightColor')}`,
      borderRadius: '8px',
      boxShadow: `0px 2px 24px -4px ${transparency(offBlack, 0.08).rgba}`,
      padding: '12px',
    }),
    display: 'grid',

    ':empty::before': {
      ...p14Regular,
      ...setCssVar('currentTextColor', cssVar('weakTextColor')),
      content: '"No matching items found"',
    },
  });

type InlineMenuCommand = string;

type MenuCommandGroup = Omit<
  ComponentProps<typeof InlineMenuGroup>,
  'children'
> & {
  readonly items: ReadonlyArray<MenuCommandItem>;
};
type MenuCommandItem = Omit<
  ComponentProps<typeof InlineMenuItem>,
  'focused' | 'onExecute'
> & {
  readonly command: InlineMenuCommand;
  readonly extraSearchTerms: ReadonlyArray<string>;
};

interface InlineMenuProps {
  readonly onExecute?: (command: InlineMenuCommand) => void;
  readonly groups: Array<MenuCommandGroup>;
  readonly search?: string;
  readonly overflow?: boolean;
  readonly empty?: boolean;
}
export const InlineMenu: FC<InlineMenuProps> = ({
  groups,
  onExecute = noop,
  search = '',
  overflow = true,
  empty = true,
}) => {
  const groupsWithItemsFiltered = groups.map(({ items, ...group }) => {
    const groupMatchesSearch = group.title
      ?.toLowerCase()
      .includes(search.toLowerCase());
    const matchingItems = groupMatchesSearch
      ? items
      : items.filter(({ command, title, description, extraSearchTerms }) =>
          [command, title, description, ...extraSearchTerms].some((term) =>
            term.toLowerCase().includes(search.toLowerCase())
          )
        );
    return { ...group, matchingItems };
  });
  const matchingCommands = groupsWithItemsFiltered
    .flatMap(({ matchingItems }) => matchingItems)
    .map(({ command }) => command);

  // SlashCommandsMenuItems do not use real browser focus, see their docs
  const [focusedCommand, setFocusedCommand] = useState<InlineMenuCommand>();

  const firstMatch = matchingCommands[0];
  useEffect(() => {
    if (overflow) {
      setFocusedCommand(firstMatch);
    }
  }, [overflow, firstMatch]);

  const onKeyDown = useCallback(
    (event: KeyboardEvent) => {
      switch (true) {
        case event.key === 'ArrowDown' && !event.shiftKey:
        case event.key === 'Tab' && !event.shiftKey:
          setFocusedCommand(
            matchingCommands[
              (focusedCommand ? matchingCommands.indexOf(focusedCommand) : -1) +
                1
            ] ?? matchingCommands[0]
          );
          event.stopPropagation();
          event.preventDefault();
          break;
        case event.key === 'ArrowUp' && !event.shiftKey:
        case event.key === 'Tab' && event.shiftKey:
          setFocusedCommand(
            matchingCommands[
              (focusedCommand
                ? matchingCommands.indexOf(focusedCommand)
                : matchingCommands.length) - 1
            ] ?? matchingCommands.slice(-1)[0]
          );
          event.stopPropagation();
          event.preventDefault();
          break;
        case event.key === 'Enter' && focusedCommand === undefined && !overflow:
          setFocusedCommand(matchingCommands[0]);
          event.stopPropagation();
          event.preventDefault();
          break;
      }
    },
    [focusedCommand, matchingCommands, overflow]
  );
  useWindowListener('keydown', onKeyDown, true);
  return (
    <div role="menu" aria-orientation="vertical" css={styles(overflow, empty)}>
      {groupsWithItemsFiltered.map(({ matchingItems, ...group }, i) =>
        matchingItems.length ? (
          <InlineMenuGroup key={i} {...group} initial={!overflow}>
            {matchingItems.map(({ command, extraSearchTerms, ...item }) => (
              <InlineMenuItem
                {...item}
                key={command}
                focused={focusedCommand === command}
                onExecute={() => onExecute(command, item.nodes)}
              />
            ))}
          </InlineMenuGroup>
        ) : null
      )}
    </div>
  );
};
