import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { notebooks, useRouteParams } from '@decipad/routing';

export const useScenarioNavigate = () => {
  const routeParams = useRouteParams(notebooks({}).notebook);
  const selectedScenario = routeParams.scenario;
  const nav = useNavigate();

  const notebookNav = notebooks({}).notebook;
  const go = useCallback(
    (params: Partial<Parameters<typeof notebookNav>[0]>, replace = false) => {
      nav(`${notebookNav({ ...routeParams, ...params }).$}`, { replace });
    },
    [nav, notebookNav, routeParams]
  );

  const setSelectedScenario = useCallback(
    (scenarioId: string | undefined) => {
      go({ scenario: scenarioId });
    },
    [go]
  );

  return [selectedScenario, setSelectedScenario] as const;
};
