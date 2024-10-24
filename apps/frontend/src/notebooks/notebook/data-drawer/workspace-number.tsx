import { decodeResultBuffer } from '@decipad/compute-backend-js';
import { formatResultPreview } from '@decipad/format';
import {
  useGetNotebookByIdQuery,
  WorkspaceNumber as GraphqlWorkspaceNumber,
  useUpsertWorkspaceNumberMutation,
} from '@decipad/graphql-client';
import { useResolved } from '@decipad/react-utils';
import { useNotebookRoute } from '@decipad/routing';
import { useToast } from '@decipad/toast';
import { Button } from '@decipad/ui';
import { assert } from '@decipad/utils';
import { FC, useMemo, useState } from 'react';

type WorkspaceNumberProps = {
  workspaceId: string;
  workspaceNumberId: string;
};

type DefinedWorkspaceNumberProps = WorkspaceNumberProps & {
  workspaceNumber: GraphqlWorkspaceNumber;
};

const DefinedWorkspaceNumber: FC<DefinedWorkspaceNumberProps> = ({
  workspaceId,
  workspaceNumber,
}) => {
  const [workspaceNumberName, setWorkspaceNumberName] = useState(
    workspaceNumber.name
  );
  const [, upsertWorkspaceNumber] = useUpsertWorkspaceNumberMutation();
  const toast = useToast();

  const result = useResolved(
    decodeResultBuffer(
      new Uint8Array(Buffer.from(workspaceNumber.encoding, 'base64'))
    )
  );

  const onSaveWorkspaceNumber = () => {
    if (workspaceNumberName.length === 0) {
      toast.warning('Workspace number must have a name.');
      return;
    }

    // TODO: Handle response.
    upsertWorkspaceNumber({
      workspaceId,
      workspaceNumber: {
        id: workspaceNumber.id,
        encoding: workspaceNumber.encoding,
        name: workspaceNumberName,
      },
    });
  };

  return (
    <>
      <span>Workspace Number</span>
      <input
        value={workspaceNumberName}
        onChange={(e) => setWorkspaceNumberName(e.target.value)}
      />

      <Button onClick={onSaveWorkspaceNumber}>Save</Button>
      {result && <>{formatResultPreview(result)}</>}
    </>
  );
};

export const WorkspaceNumber: FC<WorkspaceNumberProps> = ({
  workspaceNumberId,
  workspaceId,
}) => {
  const { notebookId } = useNotebookRoute();

  const [{ data }] = useGetNotebookByIdQuery({ variables: { id: notebookId } });

  const workspaceNumbers = data?.getPadById?.workspace?.workspaceNumbers;

  if (workspaceNumbers == null) {
    return null;
  }

  const workspaceNumber = workspaceNumbers.find(
    (workspaceNumber) => workspaceNumber.id === workspaceNumberId
  );

  assert(
    workspaceNumber != null,
    'You must have a valid workspace number at this point.'
  );

  return (
    <DefinedWorkspaceNumber
      workspaceId={workspaceId}
      workspaceNumberId={workspaceNumberId}
      workspaceNumber={workspaceNumber}
    />
  );
};

