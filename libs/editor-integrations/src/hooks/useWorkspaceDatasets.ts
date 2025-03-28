import {
  useGetExternalDataSourcesWorkspaceQuery,
  useGetWorkspaceAttachmentsQuery,
} from '@decipad/graphql-client';
import { Dataset } from '@decipad/interfaces';
import { useMemo } from 'react';
import { isCsv } from '../utils';

/**
 * Returns all workspace datasets. These include.
 * - Attachments to the workspace (CSV files).
 * - CSVs imported through a link.
 */
export const useWorkspaceDatasets = (
  workspaceId: string
): [Dataset[], Dataset[]] => {
  // TODO:
  // These requests will waterfall.
  // Create graphql query to get them both together!.

  const [{ data: workspaceAttachmentsData }] = useGetWorkspaceAttachmentsQuery({
    variables: { workspaceId },
  });

  const [{ data: workspaceDataSourcesData }] =
    useGetExternalDataSourcesWorkspaceQuery({
      variables: { workspaceId },
    });

  return useMemo(() => {
    const workspaceAttachments =
      workspaceAttachmentsData?.getWorkspaceById?.attachments ?? [];

    const workspaceDataSources =
      workspaceDataSourcesData?.getExternalDataSourcesWorkspace ?? [];

    const mixedData = [
      ...workspaceAttachments.map(
        (a): Dataset => ({
          type: 'attachment',
          dataset: a,
        })
      ),
      ...workspaceDataSources.map(
        (source): Dataset => ({ type: 'data-source', dataset: source })
      ),
    ];

    return mixedData.reduce(
      (prev, next) => {
        const [cons, sets] = prev;

        if (isCsv(next)) {
          cons.push(next);
        } else {
          sets.push(next);
        }

        return prev;
      },
      [[], []] as [Dataset[], Dataset[]]
    );
  }, [
    workspaceAttachmentsData?.getWorkspaceById?.attachments,
    workspaceDataSourcesData?.getExternalDataSourcesWorkspace,
  ]);
};
