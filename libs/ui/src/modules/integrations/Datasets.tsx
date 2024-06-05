import { useResourceUsage } from '@decipad/react-contexts';
import { Trash } from '../../icons';
import { IntegrationActionItem } from './IntegrationItem/IntegrationItem';
import {
  ExternalProvider,
  useDeleteExternalDataMutation,
  useGetExternalDataSourcesWorkspaceQuery,
  useGetWorkspaceAttachmentsQuery,
  useRemoveFileFromWorkspaceMutation,
} from '@decipad/graphql-client';
import { ReactNode } from 'react';
import {
  ThumbnailGoogleSheet,
  ThumbnailNotion,
} from '../../icons/thumbnail-icons';
import { CSVUploads } from './CSVUploads';

/* eslint decipad/css-prop-named-variable: 0 */
const ONE_MEGABYTE = 1_000_000;

const IconMap: Partial<Record<ExternalProvider, ReactNode>> = {
  notion: <ThumbnailNotion />,
  gsheets: <ThumbnailGoogleSheet />,
};

type DatasetsProps = {
  workspaceId: string;
};

export const Datasets: React.FC<DatasetsProps> = ({ workspaceId }) => {
  const [{ data }] = useGetExternalDataSourcesWorkspaceQuery({
    variables: { workspaceId },
  });

  // TODO: shift this into own component to trigger suspense seperately.
  const [{ data: workspaceAttachmentsData }] = useGetWorkspaceAttachmentsQuery({
    variables: { workspaceId },
  });

  const workspaceAttachments =
    workspaceAttachmentsData?.getWorkspaceById?.attachments ?? [];

  const [, removeExternalData] = useDeleteExternalDataMutation();
  const [, removeAttachment] = useRemoveFileFromWorkspaceMutation();

  const { storage } = useResourceUsage();

  const filteredDataSources =
    data?.getExternalDataSourcesWorkspace.filter(
      (e) => e.provider === 'notion' || e.provider === 'gsheets'
    ) ?? [];

  return (
    <>
      <p>Connected</p>
      {filteredDataSources.map((externalDataSource) => (
        <IntegrationActionItem
          icon={IconMap[externalDataSource.provider]}
          title={externalDataSource.name}
          description=""
          onClick={() => {}}
          onEdit={
            undefined
            // externalDataSource.provider === 'csv'
            //   ? undefined
            //   : () => OnAuth(externalDataSource)
          }
          onDelete={() => {
            removeExternalData({
              id: externalDataSource.id,
              workspaceId,
            });
          }}
        />
      ))}
      <p>Data Sets</p>
      <CSVUploads workspaceId={workspaceId} />
      <p>
        Storage Used: {storage.usage}MB out of {storage.quotaLimit}MB
      </p>
      {workspaceAttachments.map((attachment) => (
        <div css={{ display: 'flex' }}>
          {attachment.fileName} | Size: {attachment.fileSize}
          <div
            css={{ width: '16px', height: '16px' }}
            onClick={() => {
              storage.incrementUsageBy(-(attachment.fileSize / ONE_MEGABYTE));
              removeAttachment({ attachmentId: attachment.id });
            }}
          >
            <Trash />
          </div>
        </div>
      ))}
    </>
  );
};
