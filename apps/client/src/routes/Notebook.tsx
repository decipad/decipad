import { useMutation, useQuery } from '@apollo/client';
import { ClientEventsContext } from '@decipad/client-events';
import { Editor } from '@decipad/editor';
import {
  DuplicatePad,
  DuplicatePadVariables,
  DUPLICATE_PAD,
  GetPadById,
  GetPadByIdVariables,
  GetWorkspaces,
  GET_PAD_BY_ID,
  GET_WORKSPACES,
  PermissionType,
  UnshareNotebookWithSecret,
  UnshareNotebookWithSecretVariables,
  UNSHARE_NOTEBOOK_WITH_SECRET,
  useSharePadWithSecret,
} from '@decipad/queries';
import { LoadingSpinnerPage, NotebookTopbar } from '@decipad/ui';
import styled from '@emotion/styled';
import Head from 'next/head';
import { FC, useContext, useEffect, useState } from 'react';
import { Link, useHistory, useLocation } from 'react-router-dom';
import { useToasts } from 'react-toast-notifications';
import { getSecretPadLink } from '../lib/secret';

const Wrapper = styled('div')({
  display: 'grid',
  gridTemplate: `
    "topbar" auto
    "editor" 1fr
    /100%
  `,

  padding: '0 40px',
});

const EditorWrapper = styled('main')({
  gridArea: 'editor',
  position: 'relative',
  paddingBottom: '180px',
});
const EditorInner = styled('div')({
  maxWidth: '90ch',
  margin: 'auto',
});

const TopbarWrapper = styled('header')({
  gridArea: 'topbar',
});

const ErrorWrapper = styled('div')({
  minHeight: '100vh',
  minWidth: '100vw',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
});

const ErrorHeader = styled('h1')({
  fontSize: '2rem',
  fontWeight: 'bold',
  margin: '0',
  padding: '0',
});

const LinkButton = styled(Link)({
  backgroundColor: '#111',
  color: '#fff',
  padding: '8px 16px',
  borderRadius: '6px',
  display: 'flex',
  alignItems: 'center',
  gap: '0.75rem',
});

export interface NotebookProps {
  workspaceId: string;
  notebookId: string;
}

export const Notebook = ({
  workspaceId,
  notebookId,
}: NotebookProps): ReturnType<FC> => {
  const history = useHistory();
  const { pathname, search } = useLocation();
  const { addToast } = useToasts();
  const secret = new URLSearchParams(search).get('secret') ?? undefined;

  const { data, loading, error } = useQuery<GetPadById, GetPadByIdVariables>(
    GET_PAD_BY_ID,
    {
      variables: { id: notebookId },
      context: secret
        ? { headers: { authorization: `Bearer ${secret}` } }
        : undefined,
    }
  );

  const [sharePadWithSecret, { loading: secretLoading }] =
    useSharePadWithSecret();
  const [shareSecret, setShareSecret] = useState<string>('');
  const [shareToggleOpen, setShareToggleOpen] = useState(!!shareSecret);

  const { data: workspaces } = useQuery<GetWorkspaces>(GET_WORKSPACES);
  const [unshareNotebook] = useMutation<
    UnshareNotebookWithSecret,
    UnshareNotebookWithSecretVariables
  >(UNSHARE_NOTEBOOK_WITH_SECRET);

  const [duplicatePad] =
    useMutation<DuplicatePad, DuplicatePadVariables>(DUPLICATE_PAD);
  const handleDuplicateNotebook = (id: string) =>
    duplicatePad({
      variables: {
        id,
        targetWorkspace: workspaces?.workspaces[0].id,
      },
      context: {
        headers: {
          authorization: `Bearer ${secret}`,
        },
      },
      refetchQueries: ['GetWorkspaceById'],
      awaitRefetchQueries: true,
    })
      .then(() => history.push(`/workspaces/${workspaces?.workspaces[0].id}`))
      .catch((err) =>
        addToast(`Error duplicating notebook: ${err.message}`, {
          appearance: 'error',
        })
      );
  const clientEvent = useContext(ClientEventsContext);

  useEffect(() => {
    if (data && data.getPadById) {
      clientEvent({
        type: 'page',
        category: 'notebook',
        url: pathname,
        props: {
          title: data.getPadById.name,
        },
      });
    }
  }, [data, pathname, clientEvent]);

  useEffect(() => {
    if (data && data.getPadById) {
      data.getPadById.access.secrets.length > 0 &&
        setShareSecret(data?.getPadById?.access.secrets[0].secret);
    }
  }, [data]);

  if (loading) {
    return <LoadingSpinnerPage />;
  }

  const { getPadById } = data ?? {};
  if (error || !data || !getPadById) {
    return (
      <ErrorWrapper>
        <ErrorHeader>Error loading pad: ${error?.message}</ErrorHeader>
        <LinkButton to={`/workspaces/${workspaceId}`}>
          Back to workspace
        </LinkButton>
      </ErrorWrapper>
    );
  }

  return (
    <Wrapper>
      <Head>
        <title>{data.getPadById?.name} - Decipad</title>
      </Head>
      <EditorWrapper>
        <EditorInner>
          <Editor
            padId={getPadById.id}
            readOnly={getPadById.myPermissionType === 'READ'}
            authSecret={secret}
          />
        </EditorInner>
      </EditorWrapper>
      <TopbarWrapper>
        <NotebookTopbar
          workspaceName={getPadById.workspace.name || ''}
          notebookName={getPadById.name || 'My notebook title'}
          workspaceHref={`/workspaces/${workspaceId}`}
          usersWithAccess={getPadById.access.users ?? []}
          permission={getPadById.myPermissionType ?? undefined}
          link={
            shareSecret
              ? getSecretPadLink(
                  workspaceId,
                  notebookId,
                  getPadById.name || '',
                  shareSecret
                )
              : 'Loading...'
          }
          shareToggleActive={shareToggleOpen}
          onToggleShare={async () => {
            setShareToggleOpen((prev) => !prev);
            if (!shareSecret && !secretLoading) {
              const response = await sharePadWithSecret({
                variables: {
                  id: notebookId,
                  permissionType: PermissionType.READ,
                  canComment: false,
                },
              });
              if (response?.data?.sharePadWithSecret) {
                setShareSecret(response.data.sharePadWithSecret);
                clientEvent({
                  type: 'action',
                  action: 'notebook shared',
                  props: {
                    url: getSecretPadLink(
                      workspaceId,
                      notebookId,
                      getPadById.name || '',
                      shareSecret ?? ''
                    ),
                  },
                });
              }
            }

            if (!!shareSecret && data.getPadById) {
              const response = await unshareNotebook({
                variables: { id: data.getPadById.id, secret: shareSecret },
              });

              if (!response.data?.unshareNotebookWithSecret) {
                addToast('Failed to unshare notebook', { appearance: 'error' });
              }
            }
          }}
          onDuplicateNotebook={async () => {
            await handleDuplicateNotebook(getPadById.id);
          }}
        />
      </TopbarWrapper>
    </Wrapper>
  );
};
