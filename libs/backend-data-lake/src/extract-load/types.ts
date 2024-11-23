export interface AirbyteConnection {
  name: string;
}

export interface AirbyteSourceCreation {
  name: string;
  sourceType: string;
  configuration: Record<string, unknown>;
}

export interface AirbyteSource extends AirbyteSourceCreation {
  sourceId: string;
}

export interface AirbyteDestination {
  name: string;
}

export interface IAirbyteClient {
  getWorkspaceId: () => Promise<string>;
  createConnection: (connection: AirbyteConnection) => Promise<void>;
  createSource: (source: AirbyteSourceCreation) => Promise<AirbyteSource>;
  createDestination: (destination: AirbyteDestination) => Promise<void>;
  listSources: (
    offset: number,
    limit: number
  ) => Promise<{ data: AirbyteSource[] }>;
}
