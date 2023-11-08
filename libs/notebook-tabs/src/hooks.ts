import { createContext, useContext, useEffect, useState } from 'react';
import { MyEditor, TabElement } from '@decipad/editor-types';
import { useRouteParams } from 'typesafe-routes/react-router';
import { notebooks } from '@decipad/routing';
import { RootEditorController } from './types';

export const ControllerProvider = createContext<
  RootEditorController | undefined
>(undefined);

/**
 * Reactive hook that returns the existing tabs.
 */
export function useTabs(
  controller: RootEditorController | undefined
): Array<TabElement> {
  const [, setRender] = useState(0);

  useEffect(() => {
    if (!controller) return;
    const sub = controller.events.subscribe((v) => {
      if (v !== 'new-tab' && v !== 'remove-tab') return;
      setRender((r) => r + 1);
    });

    return () => {
      sub.unsubscribe();
    };
  }, [controller]);

  return (controller?.children.slice(1) as Array<TabElement>) ?? [];
}

/**
 * Returns the `MyEditor` object the user is currently looking at.
 */
export function useActiveEditor(
  controller: RootEditorController | undefined
): MyEditor | undefined {
  const { tab } = useRouteParams(notebooks({}).notebook);

  if (!controller) return undefined;

  return controller.getTabEditor(tab);
}

export function useEditorController(): RootEditorController | undefined {
  return useContext(ControllerProvider);
}
