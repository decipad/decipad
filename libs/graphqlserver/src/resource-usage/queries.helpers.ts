import { thirdParty, limits } from '@decipad/backend-config';
import {
  StorageSubtypes,
  type ResourceUsageRecord,
  type User,
} from '@decipad/backendtypes';
import { ResourceTypes } from '@decipad/graphqlserver-types';
import { resourceusage } from '@decipad/services';
import tables from '@decipad/tables';
import Stripe from 'stripe';

export type FrontendResourceUsageRecord = ResourceUsageRecord & {
  quotaLimit: number;
  resourceType: ResourceTypes;
};

export const getAiUsage = async (
  consumer: 'users' | 'workspaces',
  consumerId: string
): Promise<Array<FrontendResourceUsageRecord>> => {
  const tokensUsed: Array<ResourceUsageRecord | undefined> =
    await resourceusage.getResources([
      {
        resource: 'openai',
        subType: resourceusage.GPT_MODEL,
        field: resourceusage.PROMPT_TOKENS_USED,
        consumer,
        consumerId,
      },
      {
        resource: 'openai',
        subType: resourceusage.GPT_MODEL,
        field: resourceusage.COMPLETION_TOKENS_USED,
        consumer,
        consumerId,
      },
    ]);

  const { workspaces } = await tables();
  const workspace = await workspaces.get({ id: consumerId });
  const { maxCredits } = limits();
  const maxCreditsPerWs = workspace?.isPremium
    ? maxCredits.pro
    : maxCredits.free;

  return tokensUsed
    .filter((t): t is ResourceUsageRecord => t != null)
    .map((t) => ({
      ...t,
      quotaLimit: t.quotaLimit ?? maxCreditsPerWs,
      resourceType: 'openai',
    }));
};

export const getStorageUsage = async (
  workspaceId: string
): Promise<Array<FrontendResourceUsageRecord>> => {
  const storage = await resourceusage.getResources([
    {
      resource: 'storage',
      subType: StorageSubtypes.FILES,
      consumer: 'workspaces',
      consumerId: workspaceId,
    },
    {
      resource: 'storage',
      subType: StorageSubtypes.IMAGES,
      consumer: 'workspaces',
      consumerId: workspaceId,
    },
  ]);

  // probably sort this out later
  return storage
    .filter((t): t is ResourceUsageRecord => t != null)
    .map((t) => ({
      ...t,
      quotaLimit: t.quotaLimit ?? 0,
      resourceType: 'storage',
    }));
};

export const updateExtraAiAllowance = async (
  consumer: 'users' | 'workspaces',
  consumerId: string,
  paymentMethodId: string,
  user: User
) => {
  const { secretKey, extraCreditsProdId, apiVersion } = thirdParty().stripe;
  const stripe = new Stripe(secretKey, {
    apiVersion,
  });

  // TODO: refactor this when we'll have multiple prices
  const product = (
    await stripe.prices.list({
      product: extraCreditsProdId,
    })
  ).data.find((p) => p.metadata.isDefault === 'true');
  const credits = product?.metadata?.credits;

  await stripe.paymentIntents.create({
    /* eslint-disable camelcase */
    amount: product?.unit_amount ?? 0,
    currency: 'usd',
    receipt_email: user.email ?? undefined,
    metadata: {
      product_id: extraCreditsProdId,
      workspace_id: consumerId,
    },
    confirm: true,
    payment_method: paymentMethodId,
    automatic_payment_methods: {
      enabled: true,
      allow_redirects: 'never',
    },
  });

  const { workspaces, workspacesubscriptions } = await tables();
  const workspace = await workspaces.get({ id: consumerId });
  const workspaceSubscription = await workspacesubscriptions.get({
    id: consumerId,
  });
  const { maxCredits } = limits();
  let quotaLimit = 0;

  if (workspaceSubscription?.queries) {
    quotaLimit = workspaceSubscription?.queries;
  } else {
    quotaLimit = workspace?.isPremium ? maxCredits.pro : maxCredits.free;
  }

  const tokensUsed: Array<ResourceUsageRecord | undefined> =
    await resourceusage.getResources([
      {
        resource: 'openai',
        subType: resourceusage.GPT_MODEL,
        field: resourceusage.PROMPT_TOKENS_USED,
        consumer,
        consumerId,
      },
      {
        resource: 'openai',
        subType: resourceusage.GPT_MODEL,
        field: resourceusage.COMPLETION_TOKENS_USED,
        consumer,
        consumerId,
      },
    ]);

  if (tokensUsed.length === 0) {
    await resourceusage.updateWorkspaceAndUserResourceUsage({
      userId: user.id,
      workspaceId: consumerId,
      aiModel: 'gpt-4-1106-preview',
      tokensUsed: {
        completionTokensUsed: 0,
        promptTokensUsed: 0,
      },
      quotaLimit: quotaLimit + Number(credits),
    });

    return {
      newQuotaLimit: quotaLimit + Number(credits),
    };
  }

  let newCredits = 0;

  await Promise.all(
    tokensUsed
      .filter((t): t is ResourceUsageRecord => t != null)
      .map(async (usage) => {
        newCredits = usage.quotaLimit
          ? usage.quotaLimit + Number(credits)
          : quotaLimit + Number(credits);

        await resourceusage.updateWorkspaceAndUserResourceUsage({
          userId: user.id,
          workspaceId: consumerId,
          aiModel: 'gpt-4-1106-preview',
          tokensUsed: {
            completionTokensUsed: 0,
            promptTokensUsed: 0,
          },
          quotaLimit: usage.quotaLimit
            ? usage.quotaLimit + Number(credits)
            : quotaLimit + Number(credits),
        });
      })
  );

  return {
    newQuotaLimit: newCredits,
  };
};
