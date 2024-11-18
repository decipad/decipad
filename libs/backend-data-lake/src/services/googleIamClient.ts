import { z } from 'zod';
import { Service, ServiceConfig } from '@google-cloud/common';
import { datalake } from '@decipad/backend-config';
import { dataLakeId } from '../utils/dataLakeId';
import { once } from '@decipad/utils';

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
  })
);

type CreateKeyResponse = z.infer<
  ReturnType<typeof createCreateKeyResponseParser>
>;

class IAMRootClient extends Service {
  constructor() {
    const config: ServiceConfig = {
      apiEndpoint: 'https://iam.googleapis.com/v1',
      baseUrl: 'https://iam.googleapis.com/v1',
      scopes: ['https://www.googleapis.com/auth/bigquery'],
      packageJson: {
        name: 'google-cloud',
        version: '0.0.0',
      },
    };
    super(config, {
      credentials: datalake().rootCredentials,
    });
  }

  createServiceAccount(workspaceId: string): Promise<ServiceAccount> {
    return new Promise((resolve, reject) => {
      this.request(
        {
          method: 'POST',
          uri: `/projects/${this.projectId}/serviceAccounts`,
          json: {
            accountId: `${dataLakeId(workspaceId)}/serviceaccount`,
            serviceAccount: {
              displayName: `Workspace ${workspaceId} serviceaccount`,
              description: `Workspace ${workspaceId} serviceaccount`,
            },
          },
        },
        (err, response) => {
          if (err) {
            return reject(err);
          }
          resolve(createServiceAccountParser().parse(response));
        }
      );
    });
  }

  createServiceAccountPolicyAndBinding(
    serviceAccount: ServiceAccount,
    dataSetId: string
  ) {
    return new Promise((resolve, reject) => {
      this.request(
        {
          method: 'POST',
          uri: `/projects/${this.projectId}/serviceAccounts/${serviceAccount.email}/setIamPolicy`,
          json: {
            policy: {
              bindings: [
                {
                  role: `roles/bigquery.dataOwner`,
                  members: [serviceAccount.email],
                  condition: {
                    title: 'Dataset',
                    description: `Grants access to ${dataSetId}`,
                    expression: `resource.name.startsWith("projects/${this.projectId}/datasets/${dataSetId}")`,
                  },
                },
              ],
            },
          },
        },
        (err, response) => {
          if (err) {
            return reject(err);
          }
          resolve(response);
        }
      );
    });
  }

  createServiceAccountKey(
    serviceAccount: ServiceAccount
  ): Promise<CreateKeyResponse> {
    return new Promise((resolve, reject) => {
      this.request(
        {
          method: 'POST',
          uri: `/projects/${this.projectId}/serviceAccounts/${serviceAccount.name}@${this.projectId}.iam.gserviceaccount.com/keys`,
          json: {
            keyAlgorithm: 'KEY_ALG_RSA_2048',
          },
        },
        (err, response) => {
          if (err) {
            return reject(err);
          }
          resolve(createCreateKeyResponseParser().parse(response));
        }
      );
    });
  }
}

export const googleIamRootClient = () => new IAMRootClient();
