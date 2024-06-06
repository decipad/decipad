import { useResourceUsage } from '@decipad/react-contexts';
import { IntegrationActionItem } from '../IntegrationItem/IntegrationItem';
import {
  ExternalProvider,
  useDeleteExternalDataMutation,
  useGetExternalDataSourcesWorkspaceQuery,
  useRemoveFileFromWorkspaceMutation,
} from '@decipad/graphql-client';
import { ReactNode } from 'react';
import {
  ThumbnailChat,
  ThumbnailGoogleSheet,
  ThumbnailNotion,
} from '../../../icons/thumbnail-icons';

import { Dataset } from '@decipad/interfaces';
import { DatasetItem } from '../DatasetItem/DatasetItem';
import * as Styled from './styles';
import { UploadCSV } from '../UploadCSV/UploadCSV';

const IconMap: Partial<Record<ExternalProvider, ReactNode>> = {
  notion: <ThumbnailNotion />,
  gsheets: <ThumbnailGoogleSheet />,
};

type DatasetsProps = {
  workspaceId: string;
  datasets: Array<Dataset>;
};

export const Datasets: React.FC<DatasetsProps> = ({
  workspaceId,
  datasets,
}) => {
  const [{ data }] = useGetExternalDataSourcesWorkspaceQuery({
    variables: { workspaceId },
  });

  const [, removeExternalData] = useDeleteExternalDataMutation();
  const [, removeAttachment] = useRemoveFileFromWorkspaceMutation();

  const { storage } = useResourceUsage();

  const filteredDataSources =
    data?.getExternalDataSourcesWorkspace.filter(
      (e) => e.provider === 'notion' || e.provider === 'gsheets'
    ) ?? [];

  return (
    <>
      <Styled.Placeholder>
        <Styled.PlaceholderIcon>
          <ThumbnailChat />
        </Styled.PlaceholderIcon>
        <Styled.HelperTitle>No active datasets</Styled.HelperTitle>
        <Styled.HelperText>
          When you add a new dataset or CSV they will show up here
        </Styled.HelperText>
        <UploadCSV workspaceId={workspaceId} />
      </Styled.Placeholder>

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

      <p>
        Storage Used: {storage.usage}MB out of {storage.quotaLimit}MB
      </p>
      <p>Data Sets</p>
      {datasets.map((dataset) => (
        <DatasetItem
          key={dataset.dataset.id}
          dataset={dataset}
          incrementUsageBy={storage.incrementUsageBy}
          removeDatasource={(id) => removeExternalData({ id, workspaceId })}
          removeAttachment={(attachmentId) =>
            removeAttachment({ attachmentId })
          }
        />
      ))}
    </>
  );
};
