import { Dataset } from "@decipad/interfaces";
import { FC } from "react";
import { useWorkspaceDatasets } from "../hooks";
import { ActiveDataSetsWrapper } from "./styles";
import { InlineMenuItem } from "libs/ui/src/modules/editor/InlineMenuItem/InlineMenuItem";
import { ThumbnailCsv } from "libs/ui/src/icons/thumbnail-icons";
import { ExternalProvider } from "@decipad/graphql-client";

const getTypeIcon = (provider: ExternalProvider) => {
	switch (provider) {
		case "csv":
			return <ThumbnailCsv />;
		case "mysql":
			return <>sql</>;
		default:
			return <>idk</>;
	}
};

type SingleDataSetProps = {
	dataset: Dataset;
	onSelectDataset: () => void;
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
				<InlineMenuItem
					key={dataset.dataset.id}
					icon={getTypeIcon("mysql")}
					title={dataset.dataset.dataSourceName ?? "SQL Connection"}
					enabled={true}
					onExecute={onSelectDataset}
					description=""
				/>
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
