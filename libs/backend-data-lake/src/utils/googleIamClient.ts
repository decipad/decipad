/* eslint-disable no-console */
import { z } from 'zod';
import { Service, ServiceConfig } from '@google-cloud/common';
import { ProjectsClient } from '@google-cloud/resource-manager';
import { datalake } from '@decipad/backend-config';
import { dequal, getDefined, once } from '@decipad/utils';

const createServiceAccountParser = once(() =>
  z.object({
    name: z.string(),
    projectId: z.string(),
    uniqueId: z.string(),
    email: z.string(),
    displayName: z.string(),
    etag: z.string(),
    description: z.string(),
    oauth2ClientId: z.string(),
  })
);

type ServiceAccount = z.infer<ReturnType<typeof createServiceAccountParser>>;

const createCreateKeyResponseParser = once(() =>
  z.object({
    name: z.string(),
    privateKeyType: z.string(),
    privateKeyData: z.string(),
    validAfterTime: z.string().datetime(),
    validBeforeTime: z.string().datetime(),
    keyAlgorithm: z.string(),
  })
);

type CreateKeyResponse = z.infer<
  ReturnType<typeof createCreateKeyResponseParser>
>;

const createServiceAccountKeyParser = once(() =>
  z.object({
    validAfterTime: z.string().datetime(),
    validBeforeTime: z.string().datetime(),
    keyType: z.string(),
  })
);

const createServiceAccountKeysResultParser = once(() =>
  z.object({
    keys: z.array(
      z.object({
        validAfterTime: z.string().datetime(),
        validBeforeTime: z.string().datetime(),
        keyType: z.string(),
      })
    ),
  })
);

type ServiceAccountKey = z.infer<
  ReturnType<typeof createServiceAccountKeyParser>
>;

class IAMRootClient extends Service {
  constructor() {
    const config: ServiceConfig = {
      apiEndpoint: 'https://iam.googleapis.com/v1',
      baseUrl: 'https://iam.googleapis.com/v1',
      scopes: ['https://www.googleapis.com/auth/iam'],
      packageJson: {
        name: 'google-cloud',
        version: '0.0.0',
      },
    };
    super(config, {
      credentials: datalake().rootCredentials,
    });
  }

  get __projectId() {
    return datalake().rootCredentials.project_id;
  }

  getServiceAccount(workspaceId: string): Promise<ServiceAccount> {
    return new Promise((resolve, reject) => {
      this.request(
        {
          method: 'GET',
          uri: `/serviceAccounts/ws${workspaceId}@${this.__projectId}.iam.gserviceaccount.com`,
        },
        (err, response) => {
          if (err) {
            return reject(err);
          }
          try {
            resolve(createServiceAccountParser().parse(response));
          } catch (e) {
            console.warn('Error parsing service account', e);
            reject(e);
          }
        }
      );
    });
  }

  createServiceAccount(workspaceId: string): Promise<ServiceAccount> {
    return new Promise((resolve, reject) => {
      this.request(
        {
          method: 'POST',
          uri: `/serviceAccounts`,
          json: {
            accountId: `ws${workspaceId}`, // just the workspace id because a service account id must be between 6 and 30 characters
            serviceAccount: {
              displayName: `Workspace ${workspaceId} serviceaccount`,
              description: `Workspace ${workspaceId} serviceaccount`,
            },
          },
        },
        (err, response) => {
          if (err) {
            if (err.message.toLowerCase().includes('already exists')) {
              // eslint-disable-next-line no-console
              console.warn('service account already exists', workspaceId);
              return this.getServiceAccount(workspaceId)
                .then(resolve)
                .catch(reject);
            }
            return reject(err);
          }
          resolve(createServiceAccountParser().parse(response));
        }
      );
    });
  }

  async getDatasetPolicy(datasetId: string) {
    const manager = new ProjectsClient({
      credentials: datalake().rootCredentials,
    });
    const [policy] = await manager.getIamPolicy({
      resource: `projects/${this.__projectId}/datasets/${datasetId}`,
      options: {
        requestedPolicyVersion: 3,
      },
    });
    return policy;
  }

  async createServiceAccountPolicyAndBinding(
    serviceAccount: ServiceAccount,
    dataSetId: string
  ) {
    // eslint-disable-next-line no-async-promise-executor
    const currentPolicy = await this.getDatasetPolicy(dataSetId);

    console.warn('currentPolicy:', currentPolicy);

    const expectedBindings = [
      {
        role: `roles/bigquery.admin`,
        members: [`serviceAccount:${serviceAccount.email}`],
        condition: {
          title: 'Dataset',
          description: `Grants access to ${dataSetId} to the service account ${serviceAccount.email}`,
          expression: `resource.name.startsWith("projects/${this.__projectId}/datasets/${dataSetId}")`,
          location: '',
        },
      },
    ];

    const hasExpectedBindings = currentPolicy?.bindings?.filter((binding) =>
      expectedBindings.some((expectedBinding) =>
        dequal(binding, expectedBinding)
      )
    );

    if (hasExpectedBindings?.length === expectedBindings.length) {
      console.warn('binding already exists');
      return getDefined(currentPolicy);
    }

    console.warn('creating binding');

    const policy = {
      ...currentPolicy,
      version: 3,
      bindings: [...(currentPolicy?.bindings ?? []), ...expectedBindings],
    };

    const manager = new ProjectsClient({
      credentials: datalake().rootCredentials,
    });

    await manager.setIamPolicy({
      policy,
      resource: `projects/${this.__projectId}/datasets/${dataSetId}`,
    });

    return policy;
  }

  getServiceAccountKeys(
    serviceAccount: ServiceAccount
  ): Promise<ServiceAccountKey[]> {
    return new Promise((resolve, reject) => {
      this.request(
        {
          method: 'GET',
          uri: `/serviceAccounts/${serviceAccount.email}/keys`,
        },
        (err, response) => {
          if (err) {
            return reject(err);
          }
          try {
            resolve(
              createServiceAccountKeysResultParser().parse(response).keys
            );
          } catch (e) {
            console.warn('Error parsing keys', e);
            reject(e);
          }
        }
      );
    });
  }

  async getServiceAccountKey(
    serviceAccount: ServiceAccount
  ): Promise<ServiceAccountKey | undefined> {
    const keys = await this.getServiceAccountKeys(serviceAccount);
    return keys.find(
      (key) =>
        key.keyType === 'USER_MANAGED' &&
        key.validBeforeTime.startsWith('9999-') // user-created keys expire in the year 9999
    );
  }

  createServiceAccountKey(
    serviceAccount: ServiceAccount,
    forceCreation = false
  ): Promise<CreateKeyResponse | ServiceAccountKey> {
    // eslint-disable-next-line no-async-promise-executor
    return new Promise(async (resolve, reject) => {
      if (!forceCreation) {
        const existingKey = await this.getServiceAccountKey(serviceAccount);
        if (existingKey) {
          console.warn('Already has a key');
          resolve(existingKey);
          return;
        }
      }
      console.warn('Creating key');
      this.request(
        {
          method: 'POST',
          uri: `/serviceAccounts/${serviceAccount.email}/keys`,
          json: {
            keyAlgorithm: 'KEY_ALG_RSA_2048',
          },
        },
        (err, response) => {
          if (err) {
            return reject(err);
          }
          try {
            resolve(createCreateKeyResponseParser().parse(response));
          } catch (e) {
            console.warn('Error parsing key', e);
            reject(e);
          }
        }
      );
    });
  }
}

export const googleIamRootClient = () => new IAMRootClient();
