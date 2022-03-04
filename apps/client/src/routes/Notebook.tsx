import { Editor } from '@decipad/editor';
import {
  PermissionType,
  useDuplicateNotebook,
  useGetNotebookById,
  useShareNotebookWithSecret,
  useUnshareNotebookWithSecret,
} from '@decipad/queries';
import { LoadingSpinnerPage, NotebookTopbar } from '@decipad/ui';
import styled from '@emotion/styled';
import { FC, useEffect, useState } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import { useToasts } from 'react-toast-notifications';
import { getSecretNotebookLink } from '../lib/secret';

const Wrapper = styled('div')({
  padding: '0 32px',
  display: 'grid',
  gridTemplate: `
    "." auto
    "editor" 1fr
    /100%
  `,
});

const EditorWrapper = styled('div')({
  gridArea: 'editor',
  width: 'min(100%, 120ch)',
  margin: 'auto',
  order: 2,
});

const ErrorWrapper = styled('div')({
  display: 'grid',
  placeItems: 'center',
  height: '100%',
});

export interface NotebookProps {
  notebookId: string;
}

export const Notebook = ({ notebookId }: NotebookProps): ReturnType<FC> => {
  const history = useHistory();
  const { addToast } = useToasts();
  // See if the route is a shared notebook or an owned one
  const { search } = useLocation();
  const secret = new URLSearchParams(search).get('secret') ?? undefined;

  // State
  const [shareToggleActive, setShareToggleActive] = useState(false);
  const [shareSecretKey, setShareSecretKey] = useState('');

  // Queries
  const { notebook, notebookReadOnly, notebookLoading } = useGetNotebookById(
    notebookId,
    secret
  );

  // Mutations
  const [unshareNotebook] = useUnshareNotebookWithSecret(
    notebook?.id || '',
    notebook && notebook?.access.secrets.length > 0
      ? notebook?.access.secrets[0].secret
      : ''
  );
  const [shareNotebook] = useShareNotebookWithSecret(
    notebook?.id || '',
    PermissionType.READ
  );
  const [duplicateNotebook] = useDuplicateNotebook(
    notebook?.id || '',
    notebook?.workspace.id || '',
    secret || ''
  );

  // Set the share toggle button to be active if the notebook has secrets
  useEffect(() => {
    if (notebook && notebook.access.secrets.length > 0) {
      setShareToggleActive(true);
      setShareSecretKey(notebook.access.secrets[0].secret);
    } else {
      setShareToggleActive(false);
      setShareSecretKey('');
    }
  }, [notebook]);

  const notebookUrlWithSecret = getSecretNotebookLink(
    notebook?.workspace.id || '',
    notebook?.id || '',
    notebook?.name || '',
    shareSecretKey
  );

  const onShareToggleClick = async () => {
    if (shareToggleActive) {
      unshareNotebook();
      setShareSecretKey('');
    } else {
      await shareNotebook();
    }
  };

  const onDuplicateNotebook = async () => {
    const { errors } = await duplicateNotebook();

    if (errors) {
      addToast(`Error duplicating notebook: ${errors[0].message}`, {
        appearance: 'error',
      });
    }

    history.push(`/workspaces/${notebook?.workspace.id}`);
  };

  if (notebookLoading) {
    return <LoadingSpinnerPage />;
  }

  if (!notebook) {
    return (
      <ErrorWrapper>
        <h1 style={{ fontSize: '2rem' }}>Couldn't get the notebook</h1>
      </ErrorWrapper>
    );
  }

  return (
    <Wrapper>
      <EditorWrapper>
        <Editor
          notebookId={notebook?.id}
          readOnly={notebookReadOnly}
          authSecret={secret}
        />
      </EditorWrapper>
      <NotebookTopbar
        workspaceName={notebook.workspace.name}
        notebookName={
          notebook.name === '' ? '<unnamed-notebook>' : notebook.name
        }
        workspaceHref={`/workspaces/${notebook.workspace.id}`}
        usersWithAccess={notebook.access.users}
        permission={notebook.myPermissionType}
        link={notebookUrlWithSecret}
        shareToggleActive={shareToggleActive}
        onToggleShare={onShareToggleClick}
        onDuplicateNotebook={onDuplicateNotebook}
      />
    </Wrapper>
  );
};
