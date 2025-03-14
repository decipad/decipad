import { vi, it, expect, beforeEach, afterEach, describe } from "vitest";
import { Appliable, createIntegrationStore, EmptyNameException } from "./state";
import { getComputer } from "@decipad/computer";
import {
	ELEMENT_INTEGRATION,
	ELEMENT_STRUCTURED_VARNAME,
	IntegrationTypes,
} from "@decipad/editor-types";
import { TOperation } from "@udecode/plate-common";
import { identity } from "lodash";
import { Dataset } from "@decipad/interfaces";

let store = createIntegrationStore();
let computer = getComputer();

const defaultDataset: Dataset = {
	type: "attachment",
	dataset: {
		id: "id",
		url: "https://someurl.com",
		fileName: "fileName",
		fileSize: 1,
		fileType: "csv",
	},
};

const defaultBlock: IntegrationTypes.IntegrationBlock = {
	type: ELEMENT_INTEGRATION,
	id: "id",
	children: [
		{
			type: ELEMENT_STRUCTURED_VARNAME,
			id: "id-2",
			children: [{ text: "name" }],
		},
	],
	typeMappings: {},
	timeOfLastRun: undefined,
	integrationType: {
		type: "csv",
		csvUrl: "https://csv.com",
	},
	isFirstRowHeader: true,
};

beforeEach(() => {
	store = createIntegrationStore();
	computer = getComputer();

	global.fetch = vi.fn(() =>
		Promise.resolve({
			json: () => Promise.resolve(),
			arrayBuffer: () => Promise.resolve(),
		}),
	) as any;
});

afterEach(() => {
	vi.clearAllMocks();
});

const createTestAppliable = (
	block?: IntegrationTypes.IntegrationBlock,
): Appliable & {
	operations: Array<TOperation>;
} => {
	const operations: Array<TOperation> = [];

	return {
		operations,
		apply(op) {
			operations.push(op);
		},
		getEntryFromId() {
			return [block!, [0]];
		},
	};
};

describe("Starting/Editing the integration", () => {
	it("can start a new CSV integration", async () => {
		const tempId = await store
			.getState()
			.onStart("id", computer, defaultDataset);

		expect(store.getState()).toMatchObject({
			_tempName: expect.any(String),
			dataset: {
				dataset: {
					fileName: "fileName",
					fileSize: 1,
					fileType: "csv",
					id: "id",
					url: "https://someurl.com",
				},
				type: "attachment",
			},
			hiddenColumns: [],
			id: expect.any(String),
			integration: "csv",
			name: "",
			notebookId: "id",
			runner: {
				_id: expect.any(String),
				_nameToColumnId: {},
				_types: {},
				filters: [],
				name: expect.any(String),
				options: {
					importer: {
						isFirstHeaderRow: true,
					},
					runner: {
						csvUrl: "https://someurl.com",
					},
				},
				padId: "id",
				resourceName: undefined,
				type: "csv",
			},
			type: "set",
			typeMap: {},
		});

		expect(computer.getBlockIdResult$.get(tempId)).toMatchObject({
			id: expect.any(String),
			result: {
				type: {
					columnNames: [],
					columnTypes: [],
					delegatesIndexTo: undefined,
					indexName: expect.any(String),
					kind: "table",
					rowCount: undefined,
				},
				value: [],
			},
			type: "computer-result",
		});
	});

	it("can edit a CSV integration", async () => {
		const tempId = await store.getState().onStart("id", computer, defaultBlock);

		expect(store.getState()).toMatchObject({
			_tempName: expect.any(String),
			dataset: {
				children: [
					{
						children: [
							{
								text: "name",
							},
						],
						id: "id-2",
						type: "structured_varname",
					},
				],
				id: "id",
				integrationType: {
					csvUrl: "https://csv.com",
					type: "csv",
				},
				isFirstRowHeader: true,
				timeOfLastRun: undefined,
				type: "integration-block",
				typeMappings: {},
			},
			hiddenColumns: [],
			id: expect.any(String),
			integration: "csv",
			name: "name",
			notebookId: "id",
			runner: {
				_id: expect.any(String),
				_nameToColumnId: {},
				_types: {},
				filters: [],
				name: expect.any(String),
				options: {
					importer: {
						isFirstHeaderRow: true,
					},
					runner: {
						csvUrl: "https://csv.com",
						type: "csv",
					},
				},
				padId: "id",
				resourceName: undefined,
				type: "csv",
			},
			type: "set",
			typeMap: {},
		});

		expect(computer.getBlockIdResult$.get(tempId)).toMatchObject({
			id: expect.any(String),
			result: {
				type: {
					columnNames: [],
					columnTypes: [],
					delegatesIndexTo: undefined,
					indexName: expect.any(String),
					kind: "table",
					rowCount: undefined,
				},
				value: [],
			},
			type: "computer-result",
		});
	});
});

describe("Creating/Saving the integration", () => {
	it("receives error if the name is empty", async () => {
		store.getState().onStart("id", computer, defaultDataset);

		const editor = createTestAppliable();

		const value = await store
			.getState()
			.onCreate(editor, identity)
			.catch(identity);

		expect(value).toBeInstanceOf(EmptyNameException);
	});

	it("can create a new CSV integration", async () => {
		store.getState().onStart("id", computer, defaultDataset);
		store.getState().onSetName("name");

		const editor = createTestAppliable();
		await store.getState().onCreate(editor, identity);

		expect(editor.operations).toMatchObject([
			{
				node: {
					children: [
						{
							children: [
								{
									text: "name",
								},
							],
							type: "structured_varname",
						},
					],
					integrationType: {
						csvUrl: "https://someurl.com",
						type: "csv",
					},
					isFirstRowHeader: true,
					timeOfLastRun: "initial-value",
					type: "integration-block",
					typeMappings: {},
				},
				path: [1, 0],
				type: "insert_node",
			},
		]);
	});

	it("can edit a CSV integration", async () => {
		store.getState().onStart("id", computer, defaultBlock);

		const editor = createTestAppliable(defaultBlock);
		await store.getState().onCreate(editor, identity);

		expect(editor.operations).toMatchObject([
			{
				newProperties: {
					id: "id",
					integrationType: {
						csvUrl: "https://csv.com",
						type: "csv",
					},
					isFirstRowHeader: true,
					timeOfLastRun: null,
					type: "integration-block",
					typeMappings: {},
				},
				path: [0],
				properties: {
					id: "id",
					integrationType: {
						csvUrl: "https://csv.com",
						type: "csv",
					},
					isFirstRowHeader: true,
					timeOfLastRun: undefined,
					type: "integration-block",
					typeMappings: {},
				},
				type: "set_node",
			},
		]);
	});
});
