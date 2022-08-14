import { useEffect, useState } from 'react';
import { useObservable } from 'rxjs-hooks';
import { useEditorUserInteractions } from '@decipad/react-contexts';
import { useSelected } from 'slate-react';

interface UseInteractiveMenuResult {
  showInteractionMenu: boolean;
}

export const useInteractiveMenu = (): UseInteractiveMenuResult => {
  const [showInteractionMenu, setShowInteractionMenu] = useState(false);
  const interactions = useEditorUserInteractions('pasted-link');
  const pastedLink = useObservable(() => interactions);
  const selected = useSelected();

  useEffect(() => {
    if (pastedLink && selected) {
      setShowInteractionMenu(true);
    }
  }, [pastedLink, selected]);

  return {
    showInteractionMenu,
  };
};
