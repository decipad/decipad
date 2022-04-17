/* eslint-disable react-hooks/rules-of-hooks */
import { useWindowListener } from '@decipad/react-utils';
import { ClientEventsContext } from '@decipad/client-events';
import { useEditorState } from '@udecode/plate';
import { organisms } from '@decipad/ui';
import { PlateComponent } from '@decipad/editor-types';
import { Paragraph } from '@decipad/editor-components';
import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Editor } from 'slate';
import { useFocused, useSelected } from 'slate-react';
import { findPath } from '@decipad/editor-utils';
import { execute } from '../utils/slashCommands';

export const SlashCommandsParagraph: PlateComponent = (props) => {
  if (!props.element) {
    throw new Error('SlashCommandsParagraph is not a leaf');
  }

  const editor = useEditorState();
  const selected = useSelected();
  const focused = useFocused();
  const clientEvent = useContext(ClientEventsContext);

  const elementPath = findPath(editor, props.element);
  const text = elementPath && Editor.string(editor, elementPath);

  const [menuSuppressed, setMenuSuppressed] = useState(true);
  // Show when changing text
  useEffect(() => {
    if (selected) {
      setMenuSuppressed(false);
    }
    // intentionally only run when text changes while selected,
    // but not when only selection changes from false to true
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);
  // Suppress when selection moves out
  useEffect(() => {
    if (!selected) {
      setMenuSuppressed(true);
    }
  }, [selected]);

  const [showSlashCommands, setShowSlashCommands] = useState(false);
  const search = text && /^\/([a-z ]*)$/i.exec(text)?.[1];

  if (text) {
    const show = selected && focused && !menuSuppressed && search !== undefined;
    if (show !== showSlashCommands) {
      setShowSlashCommands(show);
    }
  }

  const menuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (showSlashCommands) {
      menuRef.current?.scrollIntoView({ block: 'nearest' });
    }
  }, [showSlashCommands]);

  const onKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (showSlashCommands && !event.shiftKey) {
        switch (event.key) {
          case 'Escape':
            setMenuSuppressed(true);
            event.stopPropagation();
            event.preventDefault();
            break;
        }
      }
    },
    [showSlashCommands]
  );
  useWindowListener('keydown', onKeyDown, true);

  if (showSlashCommands) {
    return (
      <>
        <Paragraph {...props} />
        <div
          ref={menuRef}
          contentEditable={false}
          css={{
            position: 'absolute',
            zIndex: 1,
            // To prevent blurring the editor when clicking around in the menu
            userSelect: 'none',
          }}
        >
          <organisms.SlashCommandsMenu
            onExecute={(command) => {
              if (elementPath) {
                execute(editor, elementPath, command);
                clientEvent({
                  type: 'action',
                  action: 'slash command',
                  props: { command },
                });
              }
            }}
            search={search}
          />
        </div>
      </>
    );
  }

  return <Paragraph {...props} />;
};
