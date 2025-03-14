import { vi, it, expect, beforeEach, afterEach } from "vitest";
import { createIntegrationStore } from "./state";
import { getComputer } from "@decipad/computer";

let store = createIntegrationStore();
let computer = getComputer();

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

it("can start a new CSV integration", async () => {
	const tempId = await store.getState().onStart("id", computer, {
		type: "attachment",
		dataset: {
			id: "id",
			url: "https://someurl.com",
			fileName: "fileName",
			fileSize: 1,
			fileType: "csv",
		},
	});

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
