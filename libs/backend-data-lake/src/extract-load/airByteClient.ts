/* eslint-disable no-console */
// eslint-disable-next-line import/no-extraneous-dependencies
import qs from 'qs';
import { z } from 'zod';
import { datalake as datalakeConfig } from '@decipad/backend-config';
import { once } from '@decipad/utils';
import type {
  AirbyteConnection,
  AirbyteConnectionCreation,
  AirbyteDestinationCreation,
  AirbyteSourceCreation,
  IAirbyteClient,
} from './types';
import { expectationFailed } from '@hapi/boom';

const createConnectionHealthResponseParser = once(() =>
  z.object({
    status: z.string(),
    message: z.string().optional(),
  })
);

// Unfortunately, there is no official Airbyte SDK for Node.js, so we need to use the REST API directly.
// This is a simple client that can be used to manage connections, sources, and destinations.
class AirbyteClient implements IAirbyteClient {
  updateSourceConfiguration: (
    sourceId: string,
    configuration: object
  ) => Promise<void>;
  private async getToken() {
    const { airbyteClientId, airbyteClientSecret, airbyteUrl } =
      datalakeConfig();
    const tokenRequestBody = JSON.stringify({
      client_id: airbyteClientId,
      client_secret: airbyteClientSecret,
      grant_type: 'client_credentials',
    });
    // get api token
    const response = await fetch(`${airbyteUrl}/api/v1/applications/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        Accept: 'application/json',
      },
      body: tokenRequestBody,
    });

    if (!response.ok) {
      throw new Error(`Failed to get token: ${response.statusText}`);
    }

    return ((await response.json()) as { access_token: string }).access_token;
  }

  private async request(method: string, path: string, body?: object) {
    const token = await this.getToken();
    console.warn('token', token);
    const { airbyteUrl } = datalakeConfig();
    const encodedBody =
      (method !== 'GET' && body && JSON.stringify(body)) || undefined;
    console.warn('encodedBody', encodedBody);
    const encodedPath =
      method === 'GET' && body ? `${path}?${qs.stringify(body)}` : path;
    const fullPath = `${airbyteUrl}/api/v1/${encodedPath}`;
    console.warn('fullPath', fullPath);
    const headers = {
      'Content-Type': 'application/json; charset=utf-8',
      Authorization: `Bearer ${token}`,
    };
    console.warn('headers', headers);
    const response = await fetch(fullPath, {
      method,
      body: encodedBody,
      headers,
    });
    if (!response.ok) {
      const responseBody = await response.text();
      console.warn('responseBody', responseBody);
      throw new Error(`Failed to ${method} ${path}: ${response.statusText}`);
    }

    return response.json();
  }

  async createConnection(connection: AirbyteConnectionCreation) {
    const result = await this.request('POST', 'connections/create', connection);
    console.warn('created connection', result);
    return result;
  }

  async listSources(offset = 0, limit = 100) {
    const workspaceId = this.getWorkspaceId();
    return (
      await this.request('POST', 'sources/list', {
        offset,
        limit,
        workspaceId,
      })
    ).sources;
  }

  async listDestinations(offset = 0, limit = 100) {
    const workspaceId = this.getWorkspaceId();
    return (
      await this.request('POST', 'destinations/list', {
        offset,
        limit,
        workspaceId,
      })
    ).destinations;
  }

  async listConnections(offset = 0, limit = 100) {
    const workspaceId = this.getWorkspaceId();
    return (
      await this.request('POST', 'connections/list', {
        offset,
        limit,
        workspaceId,
      })
    ).connections;
  }

  async listSourceDefinitions(offset = 0, limit = 100) {
    const workspaceId = this.getWorkspaceId();
    return (
      await this.request('POST', 'source_definitions/list', {
        workspaceId,
        offset,
        limit,
      })
    ).sourceDefinitions;
  }

  async listDestinationDefinitions(offset = 0, limit = 100) {
    const workspaceId = this.getWorkspaceId();
    return (
      await this.request('POST', 'destination_definitions/list', {
        workspaceId,
        offset,
        limit,
      })
    ).destinationDefinitions;
  }

  getWorkspaceId() {
    return '93f0b27d-38bb-4375-b505-56df98931944';
  }

  async createSource(source: AirbyteSourceCreation) {
    return this.request('POST', 'sources/create', source);
  }

  async updateSource(sourceId: string, source: AirbyteSourceCreation) {
    return this.request('POST', `sources/update`, {
      sourceId,
      ...source,
    });
  }

  async createDestination(destination: AirbyteDestinationCreation) {
    return this.request('POST', 'destinations/create', destination);
  }

  async checkSourceConnectionHealth(connection: AirbyteConnection) {
    const response = await this.request('POST', `sources/check_connection`, {
      sourceId: connection.sourceId,
    });
    console.warn('response', response);
    const parsedResponse =
      createConnectionHealthResponseParser().parse(response);
    if (parsedResponse.status !== 'succeeded') {
      throw expectationFailed(
        `Source connection failed: ${parsedResponse.message}`
      );
    }
  }

  async checkDestinationConnectionHealth(connection: AirbyteConnection) {
    const response = await this.request(
      'POST',
      `destinations/check_connection`,
      {
        destinationId: connection.destinationId,
      }
    );
    console.warn('response', response);
    const parsedResponse =
      createConnectionHealthResponseParser().parse(response);
    if (parsedResponse.status !== 'succeeded') {
      throw expectationFailed(
        `Destination connection failed: ${parsedResponse.message}`
      );
    }
  }

  async checkConnectionHealth(connection: AirbyteConnection) {
    await this.checkSourceConnectionHealth(connection);
    await this.checkDestinationConnectionHealth(connection);
  }
}

export const airbyteClient = (): IAirbyteClient => new AirbyteClient();
