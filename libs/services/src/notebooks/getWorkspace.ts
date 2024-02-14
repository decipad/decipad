import { WorkspaceRecord } from '@decipad/backendtypes';
import tables from '@decipad/tables';

export async function getWorkspaceFromPadId(
  padId: string
): Promise<WorkspaceRecord> {
  const data = await tables();

  const pad = await data.pads.get({ id: padId });
  if (pad == null) {
    throw new Error('Could not find pad with this ID');
  }

  if (pad.workspace_id == null) {
    throw new Error('Pad does not have a workspace associated');
  }

  const workspace = await data.workspaces.get({ id: pad.workspace_id });
  if (workspace == null) {
    throw new Error('Could not find notebooks workspace');
  }

  return workspace;
}
