/* eslint-disable no-underscore-dangle */
/* eslint decipad/css-prop-named-variable: 0 */
import {
  AttachmentFragmentFragment,
  ExternalDataSourceFragmentFragment,
  ExternalProvider,
  useCreateExternalDataSourceMutation,
  useDeleteExternalDataMutation,
  useGetExternalDataSourcesWorkspaceQuery,
  useGetWorkspaceAttachmentsQuery,
  useRemoveFileFromWorkspaceMutation,
} from '@decipad/graphql-client';
import { workspaces } from '@decipad/routing';
import { useToast } from '@decipad/toast';
import { css } from '@emotion/react';
import { p13Bold } from 'libs/ui/src/primitives';
import { nanoid } from 'nanoid';
import { FC, ReactNode, Suspense, useContext, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useRouteParams } from 'typesafe-routes/react-router';
import { IntegrationActionItem, IntegrationItem } from './IntegrationStyles';
import { ClientEventsContext } from '@decipad/client-events';
import {
  ThumbnailGoogleSheet,
  ThumbnailNotion,
} from '../../icons/thumbnail-icons';
import { TEMP_CONNECTION_NAME } from '@decipad/frontend-config';
import { isFlagEnabled } from '@decipad/feature-flags';
import { CSVUploads } from './CSVUploads';
import { useResourceUsage } from '@decipad/react-contexts';
import { Trash } from '../../icons';

const ONE_MEGABYTE = 1_000_000;

const Wrapper = css({
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  gap: '16px',
});

interface ServicesProps {
  readonly workspaceId: string;
}

const IconMap: Partial<Record<ExternalProvider, ReactNode>> = {
  notion: <ThumbnailNotion />,
  gsheets: <ThumbnailGoogleSheet />,
};

function OnAuth(externalData: ExternalDataSourceFragmentFragment) {
  window.location.replace(
    `${window.location.origin}/api/externaldatasources/${externalData.id}/auth`
  );
}

/**
 * Returns all workspace datasets. These include.
 * - Attachments to the workspace (CSV files).
 * - CSVs imported through a link.
 */
const useWorkspaceDatasets = (
  workspaceId: string
): Array<AttachmentFragmentFragment | ExternalDataSourceFragmentFragment> => {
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
      ...workspaceAttachments,
      ...workspaceDataSources.filter((source) => source.provider === 'csv'),
    ];
  }, [
    workspaceAttachmentsData?.getWorkspaceById?.attachments,
    workspaceDataSourcesData?.getExternalDataSourcesWorkspace,
  ]);
};

const SingleDataSet: FC<
  Readonly<{
    dataset: AttachmentFragmentFragment | ExternalDataSourceFragmentFragment;
    incrementUsageBy: (_: number) => void;
    removeAttachment: (_: string) => void;
    removeDatasource: (_: string) => void;
  }>
> = ({ dataset, incrementUsageBy, removeAttachment, removeDatasource }) => {
  if (dataset.__typename === 'Attachment') {
    return (
      <div css={{ display: 'flex' }}>
        {dataset.fileName} | Size: {dataset.fileSize}
        <div
          css={{ width: '16px', height: '16px' }}
          onClick={() => {
            incrementUsageBy(-(dataset.fileSize / ONE_MEGABYTE));
            removeAttachment(dataset.id);
          }}
        >
          <Trash />
        </div>
      </div>
    );
  }

  if (dataset.__typename === 'ExternalDataSource') {
    return (
      <div css={{ display: 'flex' }}>
        {dataset.name} | Size: URL so not applicable.
        <div
          css={{ width: '16px', height: '16px' }}
          onClick={() => {
            removeDatasource(dataset.id);
          }}
        >
          <Trash />
        </div>
      </div>
    );
  }

  throw new Error('dataset typename cannot be null');
};

const ExistingServices: FC<ServicesProps> = ({ workspaceId }) => {
  const [{ data }] = useGetExternalDataSourcesWorkspaceQuery({
    variables: { workspaceId },
  });

  const filteredDataSources =
    data?.getExternalDataSourcesWorkspace.filter(
      (e) => e.provider === 'notion' || e.provider === 'gsheets'
    ) ?? [];

  const datasets = useWorkspaceDatasets(workspaceId);

  const [, removeExternalData] = useDeleteExternalDataMutation();
  const [, removeAttachment] = useRemoveFileFromWorkspaceMutation();

  const { storage } = useResourceUsage();

  return (
    <>
      <p css={p13Bold}>Connected</p>
      {filteredDataSources.map((externalDataSource) => (
        <IntegrationActionItem
          icon={IconMap[externalDataSource.provider]}
          title={externalDataSource.name}
          description=""
          onClick={() => {}}
          onEdit={
            externalDataSource.provider === 'csv'
              ? undefined
              : () => OnAuth(externalDataSource)
          }
          onDelete={() => {
            removeExternalData({
              id: externalDataSource.id,
              workspaceId,
            });
          }}
        />
      ))}
      <p css={p13Bold}>Data Sets</p>
      {datasets.map((dataset) => (
        <SingleDataSet
          key={dataset.id}
          dataset={dataset}
          incrementUsageBy={storage.incrementUsageBy}
          removeDatasource={(id) => removeExternalData({ id })}
          removeAttachment={(attachmentId) =>
            removeAttachment({ attachmentId })
          }
        />
      ))}
    </>
  );
};

/**
 * Connect to various OAuth services
 *
 * So far:
 * - Notion
 */
export const Services: FC<ServicesProps> = ({ workspaceId }) => {
  const [, createDataSource] = useCreateExternalDataSourceMutation();
  const [, setQueryParams] = useSearchParams();

  const { connected } = useRouteParams(
    workspaces({}).workspace({ workspaceId }).connections({}).integrations
  );

  const toast = useToast();
  const track = useContext(ClientEventsContext);

  const { storage } = useResourceUsage();

  useEffect(() => {
    if (connected != null) {
      toast(`Successfully connected ${connected}`, 'success');
    }
  }, [connected, setQueryParams, toast]);

  async function OnConnectIntegration(provider: ExternalProvider) {
    const res = await createDataSource({
      dataSource: {
        externalId: nanoid(),
        workspaceId,
        provider,

        name: TEMP_CONNECTION_NAME,
      },
    });

    const externalData = res.data?.createExternalDataSource;

    if (externalData == null) {
      throw new Error('External data returned null');
    }

    OnAuth(externalData);
  }

  return (
    <div css={Wrapper}>
      <Suspense>
        <ExistingServices workspaceId={workspaceId} />
      </Suspense>

      <p css={p13Bold}>
        Effortlessly connect your Decipad workspace to any of these services.
      </p>
      <IntegrationItem
        icon={<ThumbnailNotion />}
        title="Notion"
        description="Work with Notion Databases at the speed of thought!"
        onClick={() => {
          track({
            segmentEvent: {
              type: 'action',
              action: 'Integration Set Up',
              props: {
                integration_type: 'notion',
                analytics_source: 'frontend',
              },
            },
          });
          OnConnectIntegration('notion');
        }}
      />
      {isFlagEnabled('GOOGLE_SHEET_INTEGRATION') && (
        <IntegrationItem
          icon={<ThumbnailGoogleSheet />}
          title="Google Sheets"
          description="Effortlessly use your spreadsheet inside Decipad!"
          onClick={() => {
            OnConnectIntegration('gsheets');
          }}
        />
      )}
      <p>
        Storage Used: {storage.usage}MB out of {storage.quotaLimit}MB
      </p>
      <CSVUploads workspaceId={workspaceId} />
    </div>
  );
};
