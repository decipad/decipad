import { useTabs } from '@decipad/editor-hooks';
import { useCallback, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { notebooks } from '@decipad/routing';
import { useRouteParams } from 'typesafe-routes/react-router';

export interface UseTabNavigateResult {
  navigateToTab: (tabId: string) => void;
  changeNotebookTitle: (newTitle: string) => void;
  tab?: string;
  tabs: ReturnType<typeof useTabs>;
  embed?: boolean;
}

export const useTabNavigate = (isReadOnly: boolean): UseTabNavigateResult => {
  const tabs = useTabs(isReadOnly);
  const routeParams = useRouteParams(notebooks({}).notebook);
  const nav = useNavigate();

  const defaultTabId = tabs.at(0)?.id;

  useEffect(() => {
    if (!routeParams.tab && defaultTabId) {
      nav(notebooks({}).notebook({ ...routeParams, tab: defaultTabId }).$, {
        replace: true,
      });
    }
  }, [defaultTabId, nav, routeParams, tabs]);

  const navigateToTab = useCallback(
    (tabId: string) => {
      nav(notebooks({}).notebook({ ...routeParams, tab: tabId }).$);
    },
    [nav, routeParams]
  );

  const changeNotebookTitle = useCallback(
    (newTitle: string) => {
      nav(
        notebooks({}).notebook({
          ...routeParams,
          notebook: {
            ...routeParams.notebook,
            name: newTitle,
          },
        }).$,
        { replace: true }
      );
    },
    [nav, routeParams]
  );

  return useMemo(
    () => ({
      ...routeParams,
      tabs,
      navigateToTab,
      changeNotebookTitle,
    }),
    [changeNotebookTitle, navigateToTab, routeParams, tabs]
  );
};
