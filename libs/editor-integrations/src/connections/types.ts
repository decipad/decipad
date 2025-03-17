import type {
	ImportElementSource,
	IntegrationTypes,
} from "@decipad/editor-types";
import { Dataset, TExecution } from "@decipad/interfaces";
import {
	CSVRunner,
	GSheetRunner,
	NotionRunner,
	SQLRunner,
} from "@decipad/notebook-tabs";
import { SetIntegrationState } from "../state";

type CommonConnectionsProps = {
	onRun: () => void;
	info: Array<TExecution>;
};

type RunnerConnectionProps<T extends SetIntegrationState["integration"]> = {
	type: T;
	externalDataId: T extends "gsheets" | "notion" ? string : never;
	runner: T extends "mysql"
		? SQLRunner
		: T extends "csv"
			? CSVRunner
			: T extends "gsheets"
				? GSheetRunner
				: T extends "notion"
					? NotionRunner
					: never;
};

export type ConnectionProps<T extends SetIntegrationState["integration"]> =
	CommonConnectionsProps & RunnerConnectionProps<T>;

export type IntegrationProps =
	| {
			type: "create";
			workspaceId: string;
			integrationBlock?: undefined;
	  }
	| {
			type: "edit";
			integrationBlock: IntegrationTypes.IntegrationBlock;
			connectionType: ImportElementSource;
			workspaceId: string;
	  };

export type ConcreteIntegrationProps = IntegrationProps & {
	onReset: () => void;

	connectionType: ImportElementSource;
	existingDataset: Dataset | undefined;
};
