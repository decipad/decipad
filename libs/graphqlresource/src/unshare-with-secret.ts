import {
  ConcreteRecord,
  GraphqlContext,
  GraphqlObjectType,
  ID,
} from '@decipad/backendtypes';
import tables from '@decipad/tables';
import { Resource } from '.';
import { expectAuthenticatedAndAuthorized } from './authorization';
import { getResources } from './utils/getResources';

export type UnshareWithSecretArgs = {
  id: ID;
  secret: string;
};

export type UnshareWithSecretFunction = (
  _: unknown,
  args: UnshareWithSecretArgs,
  context: GraphqlContext
) => Promise<boolean>;

export function unshareWithSecret<
  RecordT extends ConcreteRecord,
  GraphqlT extends GraphqlObjectType,
  CreateInputT,
  UpdateInputT
>(
  resourceType: Resource<RecordT, GraphqlT, CreateInputT, UpdateInputT>
): UnshareWithSecretFunction {
  return async function doUnshareWithSecret(
    _: unknown,
    args: UnshareWithSecretArgs,
    context: GraphqlContext
  ) {
    const resources = await getResources(resourceType, args.id);
    await expectAuthenticatedAndAuthorized(resources, context, 'ADMIN');
    const data = await tables();
    const permissions = await data.permissions.query({
      IndexName: 'byResourceAndSecret',
      KeyConditionExpression:
        'contains(:resources, resource_uri) AND secret = :secret',
      ExpressionAttributeValues: {
        ':resources': resources,
        ':secret': args.secret,
      },
    });

    await Promise.all(
      permissions.Items.map(async (permission) => {
        await data.permissions.delete({ id: permission.id });
      })
    );

    return true;
  };
}
