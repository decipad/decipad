import { TopLevelValue } from '@decipad/editor-types';
import {
  ControllerProvider,
  useTabs as _useTabs,
} from '@decipad/notebook-tabs';
import { notebooks } from '@decipad/routing';
import { useCallback, useContext } from 'react';
import { useRouteParams } from 'typesafe-routes/react-router';
/**
 * Wrapper for `useTabs` in `notebook-tabs`, so you don't need to
 * provide a controller.
 */
export const useTabs = (): ReturnType<typeof _useTabs> => {
  const controller = useContext(ControllerProvider);
  return _useTabs(controller);
};

/**
 * Returns all tabs that are not the one the user is currently looking at.
 */
export const useFilteredTabs = (): ReturnType<typeof _useTabs> => {
  const controller = useContext(ControllerProvider);
  const tabs = _useTabs(controller);
  const { tab } = useRouteParams(notebooks({}).notebook);

  if (tabs.length === 0) return [];

  const activeTabId =
    tab == null ? tabs[0].id : tabs.find((t) => t.id === tab)?.id;

  if (activeTabId == null) {
    throw new Error(
      'Tab ID must always be found, there is likely a disconnect between URL param and tabID'
    );
  }

  return tabs.filter((t) => t.id !== activeTabId);
};

type MoveTabCallback = (tabId: string, node: TopLevelValue) => void;

export const useMoveToTab = (): MoveTabCallback => {
  const controller = useContext(ControllerProvider);

  const tabs = _useTabs(controller);
  const { tab } = useRouteParams(notebooks({}).notebook);

  const activeTabIndex =
    tab == null ? 1 : tabs.findIndex((t) => t.id === tab) + 1;

  if (activeTabIndex === 0) {
    throw new Error(
      'Tab ID must always be found, there is likely a disconnect between URL param and tabID'
    );
  }

  return useCallback(
    (tabId: string, node: TopLevelValue): void => {
      const tabIndex = tabs.findIndex((t) => t.id === tabId) + 1;
      if (tabIndex === 0) {
        throw new Error(
          'TabID could not be found in tabs, look out for parameters.'
        );
      }

      if (!controller) return;

      controller.apply({
        IS_LOCAL: true,
        type: 'insert_node',
        path: [tabIndex, 0],
        node,
      });
    },
    [controller, tabs]
  );
};
