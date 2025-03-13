import { Dataset } from "@decipad/interfaces";
import { create } from "zustand";
import { getNewIntegration, isCsv } from "./utils";
import {
	CSVRunner,
	EditorController,
	getRunner,
	Runner,
	SQLRunner,
} from "@decipad/notebook-tabs";
import { getNotebookStore } from "@decipad/notebook-state";
import { assert, assertInstanceOf } from "@decipad/utils";
import { nanoid } from "nanoid";
import { getExprRef } from "@decipad/computer";
import {
	DATA_TAB_INDEX,
	IntegrationTypes,
	SimpleTableCellType,
} from "@decipad/editor-types";
import { analytics } from "@decipad/client-events";

type DefinedTypeObject = Exclude<IntegrationTypes.TypeObject, undefined>;

const getChangeTypeObject = <T extends keyof DefinedTypeObject>(
	typeObject: DefinedTypeObject | undefined,
	key: T,
	value: DefinedTypeObject[T],
) => {
	const newTypeObject: IntegrationTypes.TypeObject = {
		[key]: value,
	};

	if (typeObject == null) {
		return newTypeObject;
	} else {
		return {
			...typeObject,
			...newTypeObject,
		};
	}
};

export type SetIntegrationState = {
	type: "set";
	dataset: Dataset;

	id: string;
	name: string;

	runner: Runner;

	hiddenColumns: Array<string>;

	typeMap: IntegrationTypes.TypeMap;

	_tempName: string;
} & ConcreteIntegrations;

export type IntegrationsState =
	| {
			type: "unset";
	  }
	| SetIntegrationState;

type ConcreteIntegrations = {
	integration: "csv" | "mysql";
};

type IntegrationCommands = {
	onStart: (dataset: Dataset) => void;
	onCreate: (
		controller: EditorController,
		onBeforeCreateIntegration: (
			block: IntegrationTypes.IntegrationBlock,
		) => Promise<IntegrationTypes.IntegrationBlock>,
	) => Promise<void>;
	onSetName: (name: string) => void;
	onReset: () => void;

	onChangeColumnName: (columnName: string, newName: string) => void;
	onChangeColumnType: (
		columnName: string,
		type: SimpleTableCellType | undefined,
	) => void;
	onChangeColumnHidden: (columnName: string, isHidden: boolean) => void;

	_onTypeObjectChange: <T extends keyof DefinedTypeObject>(
		columnName: string,
		key: T,
		value: DefinedTypeObject[T],
	) => void;
};

// TODO: migrate this over to `useNotebookState`;
export const useIntegration = create<IntegrationsState & IntegrationCommands>(
	(set, get) => ({
		type: "unset" as const,

		onReset() {
			const {
				onStart,
				onCreate,
				onSetName,
				onReset,
				onChangeColumnName,
				onChangeColumnType,
				onChangeColumnHidden,
				_onTypeObjectChange,
			} = get();

			// Zustand's `set` with a `true` replace option, deletes everything that isn't present.
			// Therefore, we must keep the actions present, otherwise they too disappear.
			// We keep this object so Typescript shouts at us if we forget to add anything.
			const toKeep: IntegrationCommands &
				Extract<IntegrationsState, { type: "unset" }> = {
				type: "unset",
				onStart,
				onCreate,
				onSetName,
				onReset,
				onChangeColumnName,
				onChangeColumnType,
				onChangeColumnHidden,
				_onTypeObjectChange,
			};

			set(toKeep, true);
		},

		_onTypeObjectChange(columnName, key, value) {
			const state = get();
			assert(state.type === "set");

			const newTypeObject = getChangeTypeObject(
				state.typeMap[columnName],
				key,
				value,
			);

			const newTypeMap: IntegrationTypes.TypeMap = {
				...state.typeMap,
				[columnName]: newTypeObject,
			};

			set({
				typeMap: newTypeMap,
			});

			const withoutHiddenColumnsMap = Object.entries(newTypeMap).reduce(
				(map, [columnName, type]) => {
					map[columnName] = {
						...type,
						isHidden: false,
					};

					return map;
				},
				{} as IntegrationTypes.TypeMap,
			);

			state.runner.setTypes(withoutHiddenColumnsMap);

			// TODO: fix this.
			const hackyRegex = /:([^\/]*)\//i;
			const match = window.location.pathname.match(hackyRegex);
			assert(match != null);

			const [, notebookId] = match;

			assert(
				notebookId != null,
				"TODO: this could happen outside the notebook.",
			);

			const { computer } = getNotebookStore(notebookId).getState();
			assert(computer != null);

			// TODO: the running here should be up to each specific function.
			// You probably don't need to reimport for each little thing.
			state.runner.import(computer);
		},

		onChangeColumnName(columnName, newName) {
			get()._onTypeObjectChange(columnName, "desiredName", newName);
		},

		onChangeColumnType(columnName, columnType) {
			get()._onTypeObjectChange(columnName, "type", columnType);
		},

		onChangeColumnHidden(columnName, isHidden) {
			get()._onTypeObjectChange(columnName, "isHidden", isHidden);

			const state = get();
			assert(state.type === "set");

			const hiddenColumnsSet = new Set(state.hiddenColumns);
			if (isHidden) {
				hiddenColumnsSet.add(columnName);
			} else {
				hiddenColumnsSet.delete(columnName);
			}

			set({ hiddenColumns: Array.from(hiddenColumnsSet.values()) });
		},

		onSetName(name) {
			const { type } = get();
			assert(type === "set");

			// TODO: validation on name.
			set({ name });
		},

		onStart(dataset) {
			debugger;

			// TODO: fix this.
			const hackyRegex = /:([^\/]*)\//i;
			const match = window.location.pathname.match(hackyRegex);
			assert(match != null);

			const [, notebookId] = match;

			assert(
				notebookId != null,
				"TODO: this could happen outside the notebook.",
			);

			const { computer } = getNotebookStore(notebookId).getState();
			assert(computer != null);

			const id = nanoid();
			const tempName = getExprRef(id);

			let integrationType: "csv" | "mysql" = "csv";

			// TODO: this is bad.
			if (isCsv(dataset)) {
				integrationType = "csv";
			} else {
				integrationType = "mysql";
			}

			const runner = getRunner({
				id,
				name: tempName,
				computer,
				notebookId,
				types: {},
				integrationType,
				filters: [],
				integration: undefined,
			});

			if (isCsv(dataset)) {
				assertInstanceOf(runner, CSVRunner);

				runner.setOptions({
					runner: {
						csvUrl:
							dataset.type === "attachment"
								? dataset.dataset.url
								: dataset.dataset.dataUrl!,
					},
				});
			} else {
				assertInstanceOf(runner, SQLRunner);
				assert(dataset.type === "data-source");

				runner.setOptions({ runner: { url: dataset.dataset.dataUrl! } });
			}

			runner.import(computer);

			set({
				type: "set",
				integration: integrationType,
				dataset,

				id,
				name: "",

				runner,
				typeMap: {},

				hiddenColumns: [],

				_tempName: tempName,
			} satisfies Extract<IntegrationsState, { type: "set" }>);
		},

		async onCreate(
			controller: EditorController,
			onBeforeCreateIntegration: (
				block: IntegrationTypes.IntegrationBlock,
			) => Promise<IntegrationTypes.IntegrationBlock>,
		) {
			debugger;

			const state = get();
			// TODO: error handling states.
			assert(state.type === "set");

			// TODO: validation for name. It must have
			assert(state.name.length > 0);

			state.runner.setTypes(state.typeMap);
			const newIntegration = getNewIntegration(state.name, state.runner);
			const newBlock = await onBeforeCreateIntegration(newIntegration);

			controller.apply({
				type: "insert_node",
				path: [DATA_TAB_INDEX, 0],
				node: newBlock,
			});

			analytics.track({
				type: "action",
				action: "Notebook Integration Created",
				props: {
					integration_type: state.integration as any,
					analytics_source: "frontend",
				},
			});

			get().onReset();
		},
	}),
);
