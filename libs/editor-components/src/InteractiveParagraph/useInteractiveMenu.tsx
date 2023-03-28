import {
  ImportElementSource,
  MyElement,
  useTEditorRef,
} from '@decipad/editor-types';
import {
  isInteractionOfType,
  useComputer,
  useEditorUserInteractions,
  useEditorUserInteractionsContext,
  UserInteraction,
} from '@decipad/react-contexts';
import { useWindowListener } from '@decipad/react-utils';
import { useToast } from '@decipad/toast';
import {
  findNode,
  findNodePath,
  getNodeString,
  insertText,
  isText,
  removeNodes,
} from '@udecode/plate';
import { useSession } from 'next-auth/react';
import { useCallback, useEffect, useState } from 'react';
import { useObservable } from 'rxjs-hooks';
import { useSelected } from 'slate-react';
import { insertImport } from './insertImport';
import { insertLiveConnection } from './insertLiveConnection';

interface UseInteractiveMenuResult {
  showInteractionMenu: boolean;
  source?: ImportElementSource;
  onInteractionMenuExecute: (action: string) => void;
}

export const useInteractiveMenu = (
  element: MyElement
): UseInteractiveMenuResult => {
  const editor = useTEditorRef();
  const [showInteractionMenu, setShowInteractionMenu] = useState(false);
  const interactions = useEditorUserInteractions('pasted-link');
  const interaction = useObservable(() => interactions);
  const selected = useSelected();
  const interactionsSource = useEditorUserInteractionsContext();
  const [lastInterestingUserInteraction, setLastInterestingUserInteraction] =
    useState<UserInteraction | undefined>();
  const session = useSession();

  console.log('selected', selected);
  console.log('interaction', interaction);
  console.log('lastInterestingUserInteraction', lastInterestingUserInteraction);

  useEffect(() => {
    if (
      isInteractionOfType(interaction, 'pasted-link') &&
      !showInteractionMenu
    ) {
      console.log('YAYAYAYAY');
      // set interaction as consumed
      setLastInterestingUserInteraction(interaction);
      setShowInteractionMenu(true);
      interactionsSource.next({ type: 'consumed' });
    }
    if (showInteractionMenu && !selected) {
      setShowInteractionMenu(false);
    }
  }, [interaction, interactionsSource, selected, showInteractionMenu]);

  const cleanupAfterCommand = useCallback(
    (inter: UserInteraction | undefined) => {
      if (inter && inter.type === 'pasted-link') {
        const path = findNodePath(editor, element);
        if (path) {
          const entry = findNode(editor, {
            at: path,
            match: (node) =>
              isText(node) && getNodeString(node).includes(inter.url),
          });
          if (entry) {
            const [node, nodePath] = entry;
            const textAfterUrlRemoval = getNodeString(node).replace(
              inter.url,
              ''
            );
            if (textAfterUrlRemoval) {
              insertText(editor, textAfterUrlRemoval, { at: nodePath });
            } else {
              removeNodes(editor, { at: nodePath });
            }
          }
        }
      }
    },
    [editor, element]
  );

  const computer = useComputer();

  const toast = useToast();

  const onInteractionMenuExecute = useCallback(
    async (command: string) => {
      setShowInteractionMenu(false);
      switch (command) {
        case 'import-all':
        case 'import-islands': {
          if (
            isInteractionOfType(
              lastInterestingUserInteraction,
              'pasted-link'
            ) &&
            session.status === 'authenticated' &&
            session.data.user?.id
          ) {
            await insertImport({
              computer,
              editor,
              source: lastInterestingUserInteraction.source,
              url: lastInterestingUserInteraction.url,
              identifyIslands: command === 'import-islands',
              createdByUserId: session.data.user.id,
            });
            setLastInterestingUserInteraction(undefined);
          }
          break;
        }
        case 'connect-all':
        case 'connect-islands': {
          if (
            isInteractionOfType(lastInterestingUserInteraction, 'pasted-link')
          ) {
            try {
              await insertLiveConnection({
                computer,
                editor,
                source: lastInterestingUserInteraction.source,
                url: lastInterestingUserInteraction.url,
                identifyIslands: command === 'connect-islands',
              });
            } catch (err) {
              toast((err as Error).message, 'error');
            }
            setLastInterestingUserInteraction(undefined);
          }
        }
      }
      cleanupAfterCommand(lastInterestingUserInteraction);
    },
    [
      cleanupAfterCommand,
      computer,
      editor,
      lastInterestingUserInteraction,
      session,
      toast,
    ]
  );

  const onKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (showInteractionMenu && !event.shiftKey) {
        switch (event.key) {
          case 'Escape':
            setShowInteractionMenu(false);
            event.stopPropagation();
            event.preventDefault();
            break;
        }
      }
    },
    [showInteractionMenu]
  );
  useWindowListener('keydown', onKeyDown, true);

  return {
    showInteractionMenu,
    onInteractionMenuExecute,
    source:
      lastInterestingUserInteraction?.type === 'pasted-link'
        ? lastInterestingUserInteraction.source
        : undefined,
  };
};
