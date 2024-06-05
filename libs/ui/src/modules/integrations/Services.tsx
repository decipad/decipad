/* eslint-disable no-underscore-dangle */
/* eslint decipad/css-prop-named-variable: 0 */
import {
  ExternalDataSourceFragmentFragment,
  ExternalProvider,
  useCreateExternalDataSourceMutation,
  useDeleteExternalDataMutation,
  useGetExternalDataSourcesWorkspaceQuery,
  useRemoveFileFromWorkspaceMutation,
} from '@decipad/graphql-client';
import { workspaces } from '@decipad/routing';
import { useToast } from '@decipad/toast';
import { css } from '@emotion/react';
import { p13Bold } from 'libs/ui/src/primitives';
import { nanoid } from 'nanoid';
import { FC, ReactNode, Suspense, useContext, useEffect } from 'react';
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
import { Dataset } from '@decipad/interfaces';

const ONE_MEGABYTE = 1_000_000;

const Wrapper = css({
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  gap: '16px',
});

type ServicesProps = Readonly<{
  workspaceId: string;
  datasets: Array<Dataset>;
}>;

const IconMap: Partial<Record<ExternalProvider, ReactNode>> = {
  notion: <ThumbnailNotion />,
  gsheets: <ThumbnailGoogleSheet />,
};

function OnAuth(externalData: ExternalDataSourceFragmentFragment) {
  window.location.replace(
    `${window.location.origin}/api/externaldatasources/${externalData.id}/auth`
  );
}

const SingleDataSet: FC<
  Readonly<{
    dataset: Dataset;
    incrementUsageBy: (_: number) => void;
    removeAttachment: (_: string) => void;
    removeDatasource: (_: string) => void;
  }>
> = ({ dataset, incrementUsageBy, removeAttachment, removeDatasource }) => {
  if (dataset.type === 'attachment') {
    const attachment = dataset.dataset;
    return (
      <div css={{ display: 'flex' }}>
        {attachment.fileName} | Size: {attachment.fileSize}
        <div
          css={{ width: '16px', height: '16px' }}
          onClick={() => {
            incrementUsageBy(-(attachment.fileSize / ONE_MEGABYTE));
            removeAttachment(attachment.id);
          }}
        >
          <Trash />
        </div>
      </div>
    );
  }

  if (dataset.type === 'data-source') {
    const source = dataset.dataset;
    return (
      <div css={{ display: 'flex' }}>
        <div css={{ textOverflow: 'clip', width: '100%' }}>
          {source.name} | Size: URL so not applicable.
        </div>
        <div
          css={{ width: '100%', svg: { width: '16px', height: '16px' } }}
          onClick={() => {
            removeDatasource(source.id);
          }}
        >
          <Trash />
        </div>
      </div>
    );
  }

  throw new Error('Unreachable');
};

const ExistingServices: FC<ServicesProps & {}> = ({
  workspaceId,
  datasets,
}) => {
  const [{ data }] = useGetExternalDataSourcesWorkspaceQuery({
    variables: { workspaceId },
  });

  const filteredDataSources =
    data?.getExternalDataSourcesWorkspace.filter(
      (e) => e.provider === 'notion' || e.provider === 'gsheets'
    ) ?? [];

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

/**
 * Connect to various OAuth services
 *
 * So far:
 * - Notion
 */
export const Services: FC<ServicesProps> = (props) => {
  const { workspaceId } = props;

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
        <ExistingServices {...props} />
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
