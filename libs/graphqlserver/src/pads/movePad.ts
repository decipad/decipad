import { GraphqlContext, ID, Pad } from '@decipad/backendtypes';
import tables from '@decipad/tables';
import { UserInputError } from 'apollo-server-lambda';
import { isAuthenticatedAndAuthorized } from '../authorization';

export const movePad = async (
  _: unknown,
  { id, workspaceId }: { id: ID; workspaceId: ID },
  context: GraphqlContext
): Promise<Pad> => {
  const data = await tables();
  const pad = await data.pads.get({ id });

  if (!pad) {
    throw new UserInputError('No such pad');
  }

  await isAuthenticatedAndAuthorized(`/pads/${id}`, context, 'ADMIN');
  await isAuthenticatedAndAuthorized(
    `/workspaces/${workspaceId}`,
    context,
    'WRITE'
  );

  pad.workspace_id = workspaceId;
  await data.pads.put(pad);
  return pad;
};
