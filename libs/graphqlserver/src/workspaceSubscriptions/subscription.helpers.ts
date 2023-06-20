import tables from '@decipad/tables';
import { Stripe } from 'stripe';
import { thirdParty } from '@decipad/config';
import { resource } from '@decipad/backend-resources';
import {
  GraphqlContext,
  WorkspaceSubscriptionRecord,
} from '@decipad/backendtypes';

const stripeConfig = thirdParty().stripe;
const stripe = new Stripe(stripeConfig.secretKey, {
  apiVersion: '2022-11-15',
});

const workspacesResource = resource('workspace');

export const getWorkspaceSubscription = async (
  workspaceId: string,
  context: GraphqlContext
): Promise<WorkspaceSubscriptionRecord | undefined> => {
  await workspacesResource.expectAuthorizedForGraphql({
    context,
    recordId: workspaceId,
    minimumPermissionType: 'READ',
  });

  const data = await tables();
  return (
    await data.workspacesubscriptions.query({
      IndexName: 'byWorkspace',
      KeyConditionExpression: 'workspace_id = :workspace_id',
      ExpressionAttributeValues: {
        ':workspace_id': workspaceId,
      },
    })
  ).Items[0];
};

export const getSubscriptionMembersCount = async (subscriptionId: string) => {
  console.log('Getting subscription members count: ', subscriptionId);

  const data = await tables();
  const subscription = await data.workspacesubscriptions.get({
    id: subscriptionId,
  });

  console.log('Subscription: ', subscription);

  if (!subscription) {
    throw new Error('Subscription not found');
  }

  const members = await data.workspaceroles.query({
    IndexName: 'byWorkspaceId',
    KeyConditionExpression: 'workspace_id = :workspace_id',
    ExpressionAttributeValues: {
      ':workspace_id': subscription.workspace_id,
    },
  });

  console.log('Members: ', members.Count);

  return members.Count;
};

export const findSubscriptionByWorkspaceId = async (workspaceId: string) => {
  const data = await tables();

  console.log(
    'Searching for a workspace subscription with workspaceId: ',
    workspaceId
  );

  const workspaces = await data.workspacesubscriptions.query({
    IndexName: 'byWorkspace',
    KeyConditionExpression: 'workspace_id = :workspace_id',
    ExpressionAttributeValues: {
      ':workspace_id': workspaceId,
    },
  });

  console.log('Found workspaces: ', workspaces);

  if (workspaces.Count === 0) {
    throw new Error('Workspace not found');
  }

  return workspaces.Items[0];
};

export const updateStripeIfNeeded = async (
  subscriptionId: string,
  newQuantity: number
) => {
  console.log('Updating stripe subscription: ', subscriptionId, newQuantity);

  const subscription = await stripe.subscriptions.retrieve(subscriptionId);

  console.log('Subscription: ', subscription);

  if (subscription.items.data.length === 0) {
    throw new Error('Subscription has no items');
  }

  const subscriptionItemID = subscription.items.data[0].id;
  const previousQuantity = subscription.items.data[0].quantity;

  console.log('Updating stripe subscription item: ', {
    subscriptionItemID,
    newQuantity,
    previousQuantity,
  });

  if (newQuantity === previousQuantity) {
    return;
  }

  const result = await stripe.subscriptionItems.update(subscriptionItemID, {
    quantity: newQuantity,
  });

  console.log('Stripe subscription item updated: ', result);
};
