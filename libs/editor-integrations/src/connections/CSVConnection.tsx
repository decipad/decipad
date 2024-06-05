import { useMemo, type FC } from 'react';
import { ConnectionProps } from './types';
import { UpgradeWarningBlock } from '@decipad/editor-components';
import {
  AttachmentFragmentFragment,
  ExternalDataSourceFragmentFragment,
  useGetExternalDataSourcesWorkspaceQuery,
  useGetWorkspaceAttachmentsQuery,
} from '@decipad/graphql-client';
import { CSVUploads, MenuItem, MenuList } from '@decipad/ui';
import { URLRunner } from '../runners';
import { assertInstanceOf } from '@decipad/utils';

// COPIED FROM `Services.tsx`

type Dataset =
  | {
      type: 'attachment';
      dataset: AttachmentFragmentFragment;
    }
  | {
      type: 'data-source';
      dataset: ExternalDataSourceFragmentFragment;
    };

/**
 * Returns all workspace datasets. These include.
 * - Attachments to the workspace (CSV files).
 * - CSVs imported through a link.
 */
const useWorkspaceDatasets = (workspaceId: string): Array<Dataset> => {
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

    return [
      ...workspaceAttachments.map(
        (a): Dataset => ({
          type: 'attachment',
          dataset: a,
        })
      ),
      ...workspaceDataSources
        .filter((source) => source.provider === 'csv')
        .map((source): Dataset => ({ type: 'data-source', dataset: source })),
    ];
  }, [
    workspaceAttachmentsData?.getWorkspaceById?.attachments,
    workspaceDataSourcesData?.getExternalDataSourcesWorkspace,
  ]);
};

export const CSVConnection: FC<ConnectionProps> = ({
  runner,
  workspaceId,
  onRun,
}) => {
  assertInstanceOf(runner, URLRunner);

  const workspaceDatasets = useWorkspaceDatasets(workspaceId);

  return (
    <div css={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <div css={{ display: 'flex' }}>
        <MenuList root dropdown trigger={<div>Select CSV</div>}>
          {workspaceDatasets.map((dataset) => (
            <MenuItem
              key={dataset.dataset.id}
              onSelect={() => {
                runner.setUrl(
                  dataset.type === 'attachment'
                    ? dataset.dataset.fileName
                    : dataset.dataset.externalId!
                );
                onRun();
              }}
            >
              {dataset.type === 'attachment'
                ? dataset.dataset.fileName
                : dataset.dataset.externalId ?? 'Unknown'}
            </MenuItem>
          ))}
        </MenuList>
        <span>OR</span>
        <CSVUploads
          workspaceId={workspaceId}
          afterUpload={(url) => {
            runner.setUrl(url);
            onRun();
          }}
        />
      </div>
      <div css={{ marginTop: 'auto' }}>
        <UpgradeWarningBlock
          type="storage"
          variant="block"
          workspaceId={workspaceId}
          noun="MBs"
        />
      </div>
    </div>
  );
};
