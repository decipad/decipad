import { Dataset } from '@decipad/interfaces';
import { FC } from 'react';
import { useDataLake, useWorkspaceDatasets } from '../hooks';
import { ActiveDataSetsWrapper } from './styles';
import { InlineMenuItem } from 'libs/ui/src/modules/editor/InlineMenuItem/InlineMenuItem';
import {
  ThumbnailCode,
  ThumbnailCsv,
  ThumbnailGoogleSheet,
  ThumbnailNotion,
  ThumbnailSql,
} from 'libs/ui/src/icons/thumbnail-icons';
import { ExternalProvider } from '@decipad/graphql-client';

const getTypeIcon = (
  provider: ExternalProvider | 'codeconnection' | 'datalake'
) => {
  switch (provider) {
    case 'csv':
      return <ThumbnailCsv />;
    case 'gsheets':
      return <ThumbnailGoogleSheet />;
    case 'mysql':
      return <ThumbnailSql />;
    case 'notion':
      return <ThumbnailNotion />;
    case 'codeconnection':
      return <ThumbnailCode />;
    case 'datalake':
      return <>Data Lake</>;
    default:
      return <>idk</>;
  }
};

const getTitle = (
  provider: ExternalProvider | 'codeconnection' | 'datalake'
): string => {
  switch (provider) {
    case 'mysql':
      return 'SQL Connection';
    case 'gsheets':
      return 'GSheets Connection';
    case 'notion':
      return 'Notion Connection';
    case 'codeconnection':
      return 'Code Connection';
    case 'datalake':
      return 'Datalake Connection';
    default:
      return 'idk this one';
  }
};

type SingleDataSetProps = {
  dataset: Dataset;
  onSelectDataset: () => void;
};

const DataSourceItem: FC<
  SingleDataSetProps & { dataset: Extract<Dataset, { type: 'data-source' }> }
> = ({ dataset, onSelectDataset }) => {
  return (
    <InlineMenuItem
      key={dataset.dataset.id}
      icon={getTypeIcon(dataset.dataset.provider)}
      title={
        dataset.dataset.dataSourceName ?? getTitle(dataset.dataset.provider)
      }
      enabled={true}
      onExecute={onSelectDataset}
      description=""
    />
  );
};

const SingleDataSet: FC<SingleDataSetProps> = ({
  dataset,
  onSelectDataset,
}) => {
  switch (dataset.type) {
    case 'attachment':
      return (
        <InlineMenuItem
          key={dataset.dataset.id}
          icon={getTypeIcon('csv')}
          title={dataset.dataset.fileName}
          enabled={true}
          onExecute={onSelectDataset}
          description={(
            Math.round(dataset.dataset.fileSize / 100_000) / 10
          ).toString()}
        />
      );
    case 'data-source':
      return (
        <DataSourceItem dataset={dataset} onSelectDataset={onSelectDataset} />
      );
  }
};

type DataSetsProps = {
  workspaceId: string;
  onSelectDataset: (_dataset: Dataset) => void;
  onSelectJavascript: () => void;
  onSelectDataLake: () => void;
};

export const DataSets: FC<DataSetsProps> = ({
  workspaceId,
  onSelectDataset,
  onSelectJavascript,
  onSelectDataLake,
}) => {
  const [connections, sets] = useWorkspaceDatasets(workspaceId);

  const { dataLake } = useDataLake(workspaceId, { staleTimeMs: 5 * 1000 });

  return (
    <ActiveDataSetsWrapper>
      {connections.length > 0 && (
        <>
          <h2 className="text-sm text-slate-400">Connections</h2>
          <div>
            {connections.map((dataset) => (
              <SingleDataSet
                dataset={dataset}
                onSelectDataset={() => onSelectDataset(dataset)}
              />
            ))}
          </div>
        </>
      )}

      {dataLake != null && (
        <>
          <h2 className="text-sm text-slate-400">Data Lake</h2>

          <InlineMenuItem
            icon={getTypeIcon('datalake')}
            title="Data Lake"
            enabled={true}
            onExecute={onSelectDataLake}
            description=""
          />
        </>
      )}

      {sets.length > 0 && (
        <>
          <h2 className="text-sm text-slate-400">Datasets</h2>
          <div>
            {sets.map((dataset) => (
              <SingleDataSet
                dataset={dataset}
                onSelectDataset={() => onSelectDataset(dataset)}
              />
            ))}
          </div>
        </>
      )}

      <h2 className="text-sm text-slate-400">Code Connection</h2>
      <InlineMenuItem
        icon={getTypeIcon('codeconnection')}
        title="JavaScript"
        enabled={true}
        onExecute={onSelectJavascript}
        description=""
      />
    </ActiveDataSetsWrapper>
  );
};
