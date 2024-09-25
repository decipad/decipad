import type { FC } from 'react';
import { SidebarComponentProps } from './types';
import { Integrations } from '@decipad/editor-integrations';
import { useGetNotebookMetaQuery } from '@decipad/graphql-client';

const IntegrationsSidebar: FC<SidebarComponentProps> = ({ notebookId }) => {
  const [meta] = useGetNotebookMetaQuery({
    variables: { id: notebookId },
  });

  const workspaceId = meta.data?.getPadById?.workspace?.id;
  if (workspaceId == null) {
    return <>Sorry, you cannot use integrations right now.</>;
  }

  return <Integrations workspaceId={workspaceId} type="create" />;
};

export default IntegrationsSidebar;
