import type { FC } from 'react';
import { SidebarComponentProps } from './types';
import { useGetNotebookMetaQuery } from '@decipad/graphql-client';
import { useNotebookMetaData } from '@decipad/react-contexts';
import { useGlobalFindNode } from '@decipad/editor-hooks';
import { assert } from '@decipad/utils';
import {
  ConcreteIntegration,
  createInitialState,
} from '@decipad/editor-integrations';
import { ELEMENT_INTEGRATION, IntegrationTypes } from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';

const createInitialStateFromIntegration = (
  block: IntegrationTypes.IntegrationBlock
): ReturnType<typeof createInitialState> => {
  const initialState = createInitialState(block.integrationType.type);

  // todo.
  // figure out a way to get externalData from the url?
  switch (block.integrationType.type) {
    case 'csv':
      initialState.externalData = block.integrationType.type;
  }

  return initialState;
};

const IntegrationEditSidebar: FC<SidebarComponentProps> = ({ notebookId }) => {
  const [meta] = useGetNotebookMetaQuery({
    variables: { id: notebookId },
  });

  const integrationBlockId = useNotebookMetaData((s) => s.integrationBlockId);
  const findNode = useGlobalFindNode();
  assert(findNode != null, 'unreachable. Find node is always defined here.');

  const workspaceId = meta.data?.getPadById?.workspace?.id;
  if (workspaceId == null) {
    return <>Sorry, you cannot use integrations right now.</>;
  }

  const integrationBlock = findNode((n) => n.id === integrationBlockId);

  if (
    integrationBlock == null ||
    integrationBlock.type !== ELEMENT_INTEGRATION
  ) {
    return (
      <>
        Sorry, but we don't know which integration you are editing, please
        contact support.
      </>
    );
  }

  assertElementType(integrationBlock, ELEMENT_INTEGRATION);

  const editIntegrationState =
    createInitialStateFromIntegration(integrationBlock);

  return (
    <ConcreteIntegration
      workspaceId={workspaceId}
      initialState={editIntegrationState}
    />
  );
};

export default IntegrationEditSidebar;
