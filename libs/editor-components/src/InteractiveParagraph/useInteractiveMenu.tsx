import { useCallback, useEffect, useState } from 'react';
import { useObservable } from 'rxjs-hooks';
import { useEditorUserInteractions } from '@decipad/react-contexts';
import { useSelected } from 'slate-react';
import { useTEditorRef } from '@decipad/editor-types';
import { useWindowListener } from '@decipad/react-utils';
import { insertImport } from './insertImport';

interface UseInteractiveMenuResult {
  showInteractionMenu: boolean;
  onInteractionMenuExecute: (action: string) => void;
}

export const useInteractiveMenu = (): UseInteractiveMenuResult => {
  const editor = useTEditorRef();
  const [showInteractionMenu, setShowInteractionMenu] = useState(false);
  const interactions = useEditorUserInteractions('pasted-link');
  const pastedLink = useObservable(() => interactions);
  const selected = useSelected();
  const [interactionMenuSuppressed, setInteractionMenuSuppressed] = useState(
    !selected
  );

  useEffect(() => {
    if (pastedLink && selected) {
      if (!showInteractionMenu) {
        setShowInteractionMenu(true);
      }
    } else if (showInteractionMenu) {
      setShowInteractionMenu(false);
    }
  }, [pastedLink, selected, showInteractionMenu]);

  const onInteractionMenuExecute = useCallback(
    (command: string) => {
      switch (command) {
        case 'import': {
          pastedLink?.type === 'pasted-link' &&
            insertImport(editor, pastedLink.source, pastedLink.url);
          break;
        }
      }
      setInteractionMenuSuppressed(true);
    },
    [editor, pastedLink?.source, pastedLink?.type, pastedLink?.url]
  );

  const onKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (showInteractionMenu && !event.shiftKey) {
        switch (event.key) {
          case 'Escape':
            setInteractionMenuSuppressed(true);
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
    showInteractionMenu: showInteractionMenu && !interactionMenuSuppressed,
    onInteractionMenuExecute,
  };
};
