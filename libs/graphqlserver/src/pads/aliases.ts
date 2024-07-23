import tables from '@decipad/tables';

import { UserInputError } from 'apollo-server-lambda';
import { resource } from '@decipad/backend-resources';
import type { MutationResolvers } from '@decipad/graphqlserver-types';
import { nanoid } from 'nanoid';

const notebooks = resource('notebook');

export const addAlias: MutationResolvers['addAlias'] = async (
  _,
  { alias, padId },
  context
) => {
  const { user } = await notebooks.expectAuthorizedForGraphql({
    context,
    recordId: padId,
    minimumPermissionType: 'ADMIN',
  });
  if (user?.banned) {
    throw new UserInputError('User is banned');
  }
  const data = await tables();

  const aliasRecord: AliasRecord = {
    id: nanoid(),
    padId,
    alias,
  };

  const newAlias = await data.aliases.put(aliasRecord);

  return newAlias;
};

export const removeAlias: MutationResolvers['removeAlias'] = async (
  _,
  { aliasId },
  context
) => {
  const data = await tables();
  const alias = await data.aliases.get({ id: aliasId });

  const { user } = await notebooks.expectAuthorizedForGraphql({
    context,
    recordId: alias.padId,
    minimumPermissionType: 'ADMIN',
  });

  if (user?.banned) {
    throw new UserInputError('User is banned');
  }

  await data.aliases.delete({ id: aliasId });

  return true;
};
