import { Dataset } from "@decipad/interfaces";
import { FC } from "react";
import { useWorkspaceDatasets } from "../hooks";
import { ActiveDataSetsWrapper } from "./styles";
import { InlineMenuItem } from "libs/ui/src/modules/editor/InlineMenuItem/InlineMenuItem";
import {
	ThumbnailCsv,
	ThumbnailGoogleSheet,
	ThumbnailNotion,
	ThumbnailSql,
} from "libs/ui/src/icons/thumbnail-icons";
import { ExternalProvider } from "@decipad/graphql-client";

const getTypeIcon = (provider: ExternalProvider) => {
	switch (provider) {
		case "csv":
			return <ThumbnailCsv />;
		case "gsheets":
			return <ThumbnailGoogleSheet />;
		case "mysql":
			return <ThumbnailSql />;
		case "notion":
			return <ThumbnailNotion />;
		default:
			return <>idk</>;
	}
};

const getTitle = (provider: ExternalProvider): string => {
	switch (provider) {
		case "mysql":
			return "SQL Connection";
		case "gsheets":
			return "GSheets Connection";
		case "notion":
			return "Notion Connection";
		default:
			return "idk this one";
	}
};

type SingleDataSetProps = {
	dataset: Dataset;
	onSelectDataset: () => void;
};

const DataSourceItem: FC<
	SingleDataSetProps & { dataset: Extract<Dataset, { type: "data-source" }> }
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
		case "attachment":
			return (
				<InlineMenuItem
					key={dataset.dataset.id}
					icon={getTypeIcon("csv")}
					title={dataset.dataset.fileName}
					enabled={true}
					onExecute={onSelectDataset}
					description={(
						Math.round(dataset.dataset.fileSize / 100_000) / 10
					).toString()}
				/>
			);
		case "data-source":
			return (
				<DataSourceItem dataset={dataset} onSelectDataset={onSelectDataset} />
			);
	}
};

type DataSetsProps = {
	workspaceId: string;
	onSelectDataset: (_dataset: Dataset) => void;
};

export const DataSets: FC<DataSetsProps> = ({
	workspaceId,
	onSelectDataset,
}) => {
	const [connections, sets] = useWorkspaceDatasets(workspaceId);

	return (
		<ActiveDataSetsWrapper>
			<p>Workspace Connections</p>
			<div>
				{connections.map((dataset) => (
					<SingleDataSet
						dataset={dataset}
						onSelectDataset={() => onSelectDataset(dataset)}
					/>
				))}
			</div>

			<p>Workspace Datasets</p>
			<div>
				{sets.map((dataset) => (
					<SingleDataSet
						dataset={dataset}
						onSelectDataset={() => onSelectDataset(dataset)}
					/>
				))}
			</div>
		</ActiveDataSetsWrapper>
	);
};
