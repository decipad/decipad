import type { FC } from "react";
import type { ConnectionProps } from "./types";
import { SetIntegrationState } from "../state";
import { SQLConnection } from "./SQLConnection";
import { GSheetUrl } from "./GSheetUrl";

export const Connection = <T extends SetIntegrationState["integration"]>(
	props: ConnectionProps<T>,
): ReturnType<FC> => {
	console.log(props);
	switch (props.type) {
		case "mysql":
			// TODO: why isn't this narrowing?
			return <SQLConnection {...(props as ConnectionProps<"mysql">)} />;
		case "gsheets":
			return <GSheetUrl {...(props as ConnectionProps<"gsheets">)} />;
		default:
			return null;
	}
};
