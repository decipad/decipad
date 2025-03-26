import type { Computer } from "@decipad/computer-interfaces";
import { formatResultPreview } from "@decipad/format";

export type Serializer = {
	getVariables: () => Array<string>;
};

export const createSerializer = (computer: Computer): Serializer => {
	return {
		getVariables() {
			const variables = computer.results$.get();
			return Object.entries(variables.blockResults)
				.map(([blockId, result]) => {
					const varName = computer.getSymbolDefinedInBlock(blockId);
					if (varName == null || result.result == null) {
						return undefined;
					}

					return `${varName} = ${formatResultPreview(result.result, { quoteStrings: true })}`;
				})
				.filter((v): v is string => v != null);
		},
	};
};
