/* eslint-disable react-hooks/rules-of-hooks */
import { useWindowListener } from '@decipad/react-utils';
import { ClientEventsContext } from '@decipad/client-events';
import {
  findNodePath,
  getEndPoint,
  getNodeString,
  isCollapsed,
  setSelection,
} from '@udecode/plate';
import { templates } from '@decipad/ui';
import { PlateComponent, useTEditorRef } from '@decipad/editor-types';
import { Paragraph } from '@decipad/editor-components';
import {
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useFocused, useSelected } from 'slate-react';
import { Computer } from '@decipad/computer';
import { useSelection } from '@decipad/editor-utils';
import { dequal } from 'dequal';
import { useEditorUserInteractions } from '@decipad/react-contexts';
import { useObservable } from 'rxjs-hooks';
import { execute } from '../utils/slashCommands';

export const InteractiveParagraph = (computer: Computer): PlateComponent =>
  function SlashCommandsParagraphHOC(props) {
    if (!props.element) {
      throw new Error('SlashCommandsParagraph is not a leaf');
    }

    const editor = useTEditorRef();
    const selected = useSelected();
    const focused = useFocused();
    const clientEvent = useContext(ClientEventsContext);

    const elementPath = findNodePath(editor, props.element);
    const text = getNodeString(props.element);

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

    const search = /^\/([a-z ]*)$/i.exec(text)?.[1];
    const showSlashCommands =
      selected && focused && !menuSuppressed && search !== undefined;

    const menuRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
      menuRef.current?.scrollIntoView({ block: 'nearest' });
    }, [showSlashCommands, search]);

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

    const selection = useSelection();

    useEffect(() => {
      if (showSlashCommands && elementPath && isCollapsed(selection)) {
        const endPoint = getEndPoint(editor, elementPath);
        if (!dequal(selection?.focus, endPoint)) {
          setSelection(editor, {
            focus: endPoint,
            anchor: endPoint,
          });
        }
      }
    }, [editor, elementPath, selection, selection?.focus, showSlashCommands]);

    // interactions
    const [interactionMenu, setInteractionMenu] = useState<
      ReactNode | undefined
    >();
    const interactions = useEditorUserInteractions('pasted-link');
    const pastedLink = useObservable(() => interactions);
    useEffect(() => {
      if (pastedLink) {
        setInteractionMenu(<templates.ImportFromLinkMenu />);
      }
    }, [pastedLink]);

    if (showSlashCommands) {
      return (
        <Paragraph {...props}>
          {props.children}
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
            <templates.SlashCommandsMenu
              onExecute={(command) => {
                elementPath &&
                  execute({
                    editor,
                    path: elementPath,
                    command,
                    getAvailableIdentifier:
                      computer.getAvailableIdentifier.bind(computer),
                  });
                clientEvent({
                  type: 'action',
                  action: 'slash command',
                  props: { command },
                });
              }}
              search={search}
            />
          </div>
        </Paragraph>
      );
    }

    return <Paragraph {...props}>{interactionMenu}</Paragraph>;
  };
