export interface AirbyteConnectionCreation {
  name: string;
  sourceId: string;
  destinationId: string;
}

export interface AirbyteConnection extends AirbyteConnectionCreation {
  connectionId: string;
}

export interface AirbyteSourceCreation {
  name: string;
  sourceType: string;
  configuration: Record<string, unknown>;
}

export interface AirbyteSource extends AirbyteSourceCreation {
  sourceId: string;
}

export interface AirbyteDestinationCreation {
  name: string;
  destinationType: string;
  configuration: Record<string, unknown>;
}

export interface AirbyteDestination extends AirbyteDestinationCreation {
  destinationId: string;
}

export interface IAirbyteClient {
  getWorkspaceId: () => Promise<string>;
  createConnection: (
    connection: AirbyteConnectionCreation
  ) => Promise<AirbyteConnection>;
  createSource: (source: AirbyteSourceCreation) => Promise<AirbyteSource>;
  createDestination: (
    destination: AirbyteDestinationCreation
  ) => Promise<AirbyteDestination>;
  listSources: (
    offset: number,
    limit: number
  ) => Promise<{ data: AirbyteSource[] }>;
  listDestinations: (
    offset: number,
    limit: number
  ) => Promise<{ data: AirbyteDestination[] }>;
  listConnections: (
    offset: number,
    limit: number
  ) => Promise<{ data: AirbyteConnection[] }>;
}
