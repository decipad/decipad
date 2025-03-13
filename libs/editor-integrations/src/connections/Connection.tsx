import type { FC } from "react";
import type { ConnectionProps } from "./types";
import { SQLConnection } from "./sql";
import { SetIntegrationState } from "../state";

export const Connection = <T extends SetIntegrationState["integration"]>(
	props: ConnectionProps<T>,
): ReturnType<FC> => {
	switch (props.type) {
		case "mysql":
			// TODO: why isn't this narrowing?
			return <SQLConnection {...(props as ConnectionProps<"mysql">)} />;
		default:
			return null;
	}
};
