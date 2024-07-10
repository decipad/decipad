import { EditIntegration } from '@decipad/editor-integrations';
import { useGetNotebookMetaQuery } from '@decipad/graphql-client';
import { useNotebookMetaData } from '@decipad/react-contexts';
import type { FC } from 'react';
import { SidebarComponentProps } from './types';

const IntegrationEditSidebar: FC<SidebarComponentProps> = ({
  notebookId,
  editor,
}) => {
  const [meta] = useGetNotebookMetaQuery({
    variables: { id: notebookId },
  });

  const [blockId] = useNotebookMetaData((s) => [s.blockId]);

  const workspaceId = meta.data?.getPadById?.workspace?.id;
  if (workspaceId == null) {
    return <>Sorry, you cannot use integrations right now.</>;
  }

  if (blockId == null) {
    return (
      <>
        Sorry, but we don't know which integration you are editing, please
        contact support.
      </>
    );
  }

  return (
    <EditIntegration
      workspaceId={workspaceId}
      editor={editor}
      blockId={blockId}
    />
  );
};

export default IntegrationEditSidebar;
