import { useWindowListener } from '@decipad/react-utils';
import { css } from '@emotion/react';
import { ComponentProps, FC, useCallback, useEffect, useState } from 'react';
import { noop } from '@decipad/utils';
import { isEnabled } from '@decipad/feature-flags';
import { ImportFromLinkMenuItem } from '../../atoms';
import {
  Blockquote,
  Calculations,
  Callout,
  Chart,
  DatePicker,
  Divider,
  Heading1,
  Heading2,
  Input,
  Slider,
  TableSlash,
} from '../../icons';
import { ImportFromLinkMenuGroup } from '../../molecules';
import {
  cssVar,
  offBlack,
  p14Regular,
  setCssVar,
  transparency,
} from '../../primitives';

const SLASH_COMMANDS = [
  'calculation-block',
  'input',
  'table',
  'data-view',
  'eval',
  'plot',
  'heading1',
  'heading2',
  'import',
  'slider',
  'datepicker',
  'divider',
  'callout',
  'blockquote',
  'divider',
] as const;
type SlashCommand = typeof SLASH_COMMANDS[number];

const styles = css({
  maxWidth: '80vw',
  maxHeight: '40vh',
  overflowX: 'hidden',
  overflowY: 'scroll',
  display: 'grid',
  gridTemplateColumns: 'fit-content(75vw)',
  padding: '12px',

  backgroundColor: cssVar('backgroundColor'),
  border: `1px solid ${cssVar('strongHighlightColor')}`,
  borderRadius: '8px',
  boxShadow: `0px 2px 24px -4px ${transparency(offBlack, 0.08).rgba}`,

  ':empty::before': {
    ...p14Regular,
    ...setCssVar('currentTextColor', cssVar('weakTextColor')),
    content: '"No matching items found"',
  },
});

interface ImportFromLinkMenuProps {
  readonly onExecute?: (command: SlashCommand) => void;

  readonly search?: string;
}
export const ImportFromLinkMenu = ({
  onExecute = noop,
  search = '',
}: ImportFromLinkMenuProps): ReturnType<FC> => {
  // ImportFromLinkMenuItems do not use real browser focus, see their docs
  const [focusedCommand, setFocusedCommand] = useState<SlashCommand>();

  const firstMatch = matchingCommands[0];
  useEffect(() => {
    setFocusedCommand(firstMatch);
  }, [firstMatch]);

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
        case event.key === 'Enter' && focusedCommand === undefined:
          setFocusedCommand(matchingCommands[0]);
          event.stopPropagation();
          event.preventDefault();
          break;
      }
    },
    [focusedCommand, matchingCommands]
  );
  useWindowListener('keydown', onKeyDown, true);
  return (
    <div role="menu" aria-orientation="vertical" css={styles}>
      {groupsWithItemsFiltered.map(({ matchingItems, ...group }, i) =>
        matchingItems.length ? (
          <ImportFromLinkMenuGroup key={i} {...group}>
            {matchingItems.map(({ command, extraSearchTerms, ...item }) => (
              <ImportFromLinkMenuItem
                {...item}
                key={command}
                focused={focusedCommand === command}
                onExecute={() => onExecute(command)}
              />
            ))}
          </ImportFromLinkMenuGroup>
        ) : null
      )}
    </div>
  );
};
