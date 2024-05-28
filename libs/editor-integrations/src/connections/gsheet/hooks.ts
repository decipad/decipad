import {
  ExternalDataSourceFragmentFragment,
  useGetExternalDataSourcesWorkspaceQuery,
} from '@decipad/graphql-client';
import { useMemo } from 'react';

export const useGSheetConnections = (
  workspaceId: string
): Array<ExternalDataSourceFragmentFragment> => {
  const [{ data: wsDatasources }] = useGetExternalDataSourcesWorkspaceQuery({
    variables: {
      workspaceId,
    },
  });

  return useMemo(
    () =>
      wsDatasources?.getExternalDataSourcesWorkspace.filter(
        (s) => s.provider === 'gsheets'
      ) ?? [],
    [wsDatasources?.getExternalDataSourcesWorkspace]
  );
};
