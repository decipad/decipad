import { datalake as datalakeConfig } from '@decipad/backend-config';
import type {
  AirbyteConnectionCreation,
  AirbyteDestinationCreation,
  AirbyteSourceCreation,
  IAirbyteClient,
} from './types';

// Unfortunately, there is no official Airbyte SDK for Node.js, so we need to use the REST API directly.
// This is a simple client that can be used to manage connections, sources, and destinations.
class AirbyteClient implements IAirbyteClient {
  private async getToken() {
    const { airbyteClientId, airbyteClientSecret, airbyteUrl } =
      datalakeConfig();
    // get api token
    const response = await fetch(`${airbyteUrl}/api/v1/token`, {
      method: 'POST',
      body: JSON.stringify({
        client_id: airbyteClientId,
        client_secret: airbyteClientSecret,
      }),
    });

    if (!response.ok) {
      throw new Error(`Failed to get token: ${response.statusText}`);
    }

    return response.json();
  }

  private async request(method: string, path: string, body?: object) {
    const token = await this.getToken();
    const { airbyteUrl } = datalakeConfig();
    const response = await fetch(`${airbyteUrl}/api/v1/${path}`, {
      method,
      body: body && JSON.stringify(body),
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        Accept: 'application/json; charset=utf-8',
        Authorization: `Bearer ${token}`,
      },
    });
    if (!response.ok) {
      throw new Error(`Failed to ${method} ${path}: ${response.statusText}`);
    }

    return response.json();
  }

  async createConnection(connection: AirbyteConnectionCreation) {
    return this.request('POST', '/api/v1/connections', connection);
  }

  async listSources(offset = 0, limit = 100) {
    return this.request('GET', '/api/v1/sources', {
      offset,
      limit,
    });
  }

  async listDestinations(offset = 0, limit = 100) {
    return this.request('GET', '/api/v1/destinations', {
      offset,
      limit,
    });
  }

  async listConnections(offset = 0, limit = 100) {
    return this.request('GET', '/api/v1/connections', {
      offset,
      limit,
    });
  }

  async getWorkspaceId() {
    const { data: workspaces } = await this.request(
      'GET',
      `/api/v1/workspaces`
    );
    if (workspaces.length !== 1) {
      throw new Error('Expected exactly one workspace');
    }
    return workspaces[0].workspaceId;
  }

  async createSource(source: AirbyteSourceCreation) {
    return this.request('POST', '/api/v1/sources', source);
  }

  async createDestination(destination: AirbyteDestinationCreation) {
    return this.request('POST', '/api/v1/destinations', destination);
  }
}

export const airbyteClient = (): IAirbyteClient => new AirbyteClient();
