import { UserInputError } from 'apollo-server-lambda';
import {
  ID,
  GraphqlContext,
  ConcreteRecord,
  PermissionType,
  GraphqlObjectType,
} from '@decipad/backendtypes';
import { notify as notifyInvitee } from '@decipad/services/invites';
import { create as createUser } from '@decipad/services/users';
import tables from '@decipad/tables';
import { expectAuthenticatedAndAuthorized, requireUser } from './authorization';
import { Resource } from '.';
import { ShareWithUserFunction } from './share-with-user';

export type ShareWithEmailArgs = {
  id: ID;
  email: string;
  permissionType: PermissionType;
  canComment?: boolean;
};

export type ShareWithEmailFunction<RecordT extends ConcreteRecord> = (
  _: unknown,
  args: ShareWithEmailArgs,
  context: GraphqlContext
) => Promise<RecordT>;

export const shareWithEmail = <
  RecordT extends ConcreteRecord,
  GraphqlT extends GraphqlObjectType,
  CreateInputT,
  UpdateInputT
>(
  resourceType: Resource<RecordT, GraphqlT, CreateInputT, UpdateInputT>
): ((
  shareWithUser: ShareWithUserFunction
) => ShareWithEmailFunction<RecordT>) => {
  return (shareWithUser: ShareWithUserFunction) =>
    async (
      _: unknown,
      args: ShareWithEmailArgs,
      context: GraphqlContext
    ): Promise<RecordT> => {
      const resource = `/${resourceType.resourceTypeName}/${args.id}`;
      await expectAuthenticatedAndAuthorized(resource, context, 'ADMIN');
      const actingUser = requireUser(context);

      const data = await resourceType.dataTable();
      const record = await data.get({ id: args.id });
      if (!record) {
        throw new UserInputError(`no such ${resourceType.humanName}`);
      }

      const emailKeyId = `email:${args.email}`;
      const { userkeys, users } = await tables();
      const emailKey = await userkeys.get({ id: emailKeyId });

      const registeredUserId = emailKey?.user_id;

      const user = registeredUserId
        ? await users.get({ id: registeredUserId })
        : (
            await createUser({
              name: args.email,
              email: args.email,
            })
          ).user;

      if (!user) {
        // Invariant: if we have a registeredUserId, we should have a user
        throw new UserInputError(`no such user ${registeredUserId}`);
      }

      await shareWithUser(
        _,
        {
          id: args.id,
          userId: user.id,
          permissionType: args.permissionType,
          canComment: args.canComment,
        },
        context
      );

      notifyInvitee({
        user,
        email: args.email,
        invitedByUser: actingUser,
        isRegistered: registeredUserId != null,
        resourceType: resourceType,
        resourceName: '<some day you will see an actual name here :p>',
        resourceLink: 'https://deci.example.com/n/1234567890',
      });

      return record;
    };
};
