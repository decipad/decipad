import { GraphqlContext, ID, Pad } from '@decipad/backendtypes';
import tables from '@decipad/tables';
import { UserInputError } from 'apollo-server-lambda';
import { isAuthenticatedAndAuthorized } from '../authorization';

export const movePad = async (
  _: unknown,
  { id, workspaceId }: { id: ID; workspaceId: ID },
  context: GraphqlContext
): Promise<Pad> => {
  const resource = `/pads/${id}`;
  const data = await tables();
  const pad = await data.pads.get({ id });

  if (!pad) {
    throw new UserInputError('No such pad');
  }

  if (!pad.isPublic) {
    await isAuthenticatedAndAuthorized(resource, context, 'READ');
  }

  const workspaceResource = `/workspaces/${workspaceId}`;
  await isAuthenticatedAndAuthorized(workspaceResource, context, 'WRITE');

  pad.workspace_id = workspaceId;
  await data.pads.put(pad);
  return pad;
};
