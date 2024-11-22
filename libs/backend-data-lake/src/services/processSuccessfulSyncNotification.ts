/* eslint-disable no-console */
import { z } from 'zod';
import { parseConnectionName } from '../utils/parseConnectionName';
import { ensureNormalizedDestinations } from '../transforms/ensureNormalizedDestinations';

const webhookSuccessfulSyncDataParser = z.object({
  data: z.object({
    connection: z.object({
      id: z.string(),
      name: z.string(),
      url: z.string().url(),
    }),
  }),
});

export type WebhookSuccessfulSyncData = z.infer<
  typeof webhookSuccessfulSyncDataParser
>;

export const processSuccessfulSyncNotification = async (
  body: Record<string, unknown>
) => {
  const {
    data: { connection },
  } = webhookSuccessfulSyncDataParser.parse(body);

  console.warn('processSuccessfulSyncNotification', connection);

  const [workspaceId, realm, provider] = parseConnectionName(connection.name);

  console.warn(
    'processSuccessfulSyncNotification: connection name',
    connection.name
  );
  console.warn('processSuccessfulSyncNotification: workspaceId', workspaceId);
  console.warn('processSuccessfulSyncNotification: realm', realm);
  console.warn('processSuccessfulSyncNotification: provider', provider);

  await ensureNormalizedDestinations(workspaceId, realm, provider);
};
