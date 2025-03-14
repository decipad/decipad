import { analytics } from "@decipad/client-events";
import { getExprRef } from "@decipad/computer";
import {
	DATA_TAB_INDEX,
	ELEMENT_INTEGRATION,
	IntegrationTypes,
	SimpleTableCellType,
} from "@decipad/editor-types";
import { Dataset } from "@decipad/interfaces";
import { getNotebookStore } from "@decipad/notebook-state";
import {
	CSVRunner,
	EditorController,
	Runner,
	SQLRunner,
	getRunner,
} from "@decipad/notebook-tabs";
import { assert } from "@decipad/utils";
import { getNodeString, isElement } from "@udecode/plate-common";
import omit from "lodash.omit";
import { nanoid } from "nanoid";
import { create } from "zustand";
import { getNewIntegration } from "./utils";

type DefinedTypeObject = Exclude<IntegrationTypes.TypeObject, undefined>;

const isIntegrationBlock = (
	dataset: Dataset | IntegrationTypes.IntegrationBlock,
): dataset is IntegrationTypes.IntegrationBlock => {
	return isElement(dataset) && dataset.type === ELEMENT_INTEGRATION;
};

const isCsv = (
	dataset: Dataset | IntegrationTypes.IntegrationBlock,
): dataset is Dataset | IntegrationTypes.IntegrationBlock<"csv"> =>
	isIntegrationBlock(dataset)
		? dataset.integrationType.type === "csv"
		: dataset.type === "attachment" || dataset.dataset.provider === "csv";

const getCsvOptions = (
	dataset: Dataset | IntegrationTypes.IntegrationBlock,
): Partial<CSVRunner["options"]>["runner"] => {
	if (isIntegrationBlock(dataset)) {
		assert(dataset.integrationType.type === "csv");

		return dataset.integrationType;
	} else if (dataset.type === "attachment") {
		return { csvUrl: dataset.dataset.url };
	} else {
		return { csvUrl: dataset.dataset.dataUrl! };
	}
};

const getSqlOptions = (
	dataset: Dataset | IntegrationTypes.IntegrationBlock,
): Partial<SQLRunner["options"]>["runner"] => {
	if (isIntegrationBlock(dataset)) {
		assert(dataset.integrationType.type === "mysql");

		return dataset.integrationType;
	} else if (dataset.type === "attachment") {
		return { url: dataset.dataset.url };
	} else {
		return { url: dataset.dataset.dataUrl! };
	}
};

const getRunnerOptions = (
	runnerType: Runner["type"],
	dataset: Dataset | IntegrationTypes.IntegrationBlock,
): Partial<Runner["options"]>["runner"] => {
	switch (runnerType) {
		case "csv":
			return getCsvOptions(dataset);
		case "mySql":
			return getSqlOptions(dataset);
		default:
			throw new Error("Not implemented");
	}
};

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
	dataset: Dataset | IntegrationTypes.IntegrationBlock;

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
	onStart: (dataset: Dataset | IntegrationTypes.IntegrationBlock) => void;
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

			let id = nanoid();
			let tempName = getExprRef(id);

			// TODO: this is bad.
			let integrationType: "csv" | "mysql" = "csv";
			if (isIntegrationBlock(dataset)) {
				integrationType = dataset.integrationType.type as "csv" | "mysql";
			} else {
				if (isCsv(dataset)) {
					integrationType = "csv";
				} else {
					integrationType = "mysql";
				}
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

			runner.setOptions({ runner: getRunnerOptions(runner.type, dataset) });
			runner.import(computer);

			set({
				type: "set",
				integration: integrationType,
				dataset,

				id,
				name: isIntegrationBlock(dataset)
					? getNodeString(dataset.children[0])
					: "",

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
			// TODO: error handling states.
			const state = get();
			assert(state.type === "set");

			// TODO: validation for name. It must have
			assert(state.name.length > 0);

			if (isIntegrationBlock(state.dataset)) {
				const entry = controller.getEntryFromId(state.dataset.id);
				assert(
					entry != null,
					"Could not find the integration. Better error here? The user could have lost their integration...",
				);

				const [node, path] = entry;
				assert(node.type === ELEMENT_INTEGRATION, "same as above.");

				const childlessNode = omit(node, "children");

				controller.apply({
					type: "set_node",
					path,
					properties: childlessNode,
					newProperties: {
						...childlessNode,
						integrationType: state.runner.intoIntegrationType(),
						isFirstRowHeader:
							"isFirstHeaderRow" in state.runner.options.importer &&
							typeof state.runner.options.importer.isFirstHeaderRow ===
								"boolean"
								? state.runner.options.importer.isFirstHeaderRow
								: false,
						typeMappings: state.runner.types,
						timeOfLastRun: null,
					} satisfies Omit<IntegrationTypes.IntegrationBlock, "children">,
				});

				// TODO Add analytics;
			} else {
				state.runner.setTypes(state.typeMap);
				const newIntegration = getNewIntegration(state.name, state.runner);
				const newBlock = await onBeforeCreateIntegration(newIntegration);

				controller.apply({
					type: "insert_node",
					path: [DATA_TAB_INDEX, 0],
					node: newBlock,
				});
			}

			get().onReset();
		},
	}),
);
