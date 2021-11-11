import { Editor } from '@decipad/editor';
import { PermissionType, useSharePadWithSecret } from '@decipad/queries';
import { LoadingSpinnerPage, NotebookTopbar } from '@decipad/ui';
import styled from '@emotion/styled';
import { FC, useState } from 'react';
import { Link, useHistory, useLocation } from 'react-router-dom';
import { getSecretPadLink } from '../lib/secret';
import { useGetPadById } from '../queries/useGetPadById';

const Wrapper = styled('div')({
  padding: '16px',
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

const EditorWrapper = styled('div')({
  position: 'relative',
  marginTop: '32px',
});

const EditorInner = styled('div')({
  maxWidth: '120ch',
  margin: 'auto',
});

export interface PadProps {
  workspaceId: string;
  padId: string;
}

export const Pad = ({ workspaceId, padId }: PadProps): ReturnType<FC> => {
  const history = useHistory();
  const { search } = useLocation();
  const secret = new URLSearchParams(search).get('secret') ?? undefined;

  const { data, loading, error } = useGetPadById({
    variables: { id: padId },
    context: secret
      ? { headers: { authorization: `Bearer ${secret}` } }
      : undefined,
  });

  const [sharePadWithSecret, { loading: secretLoading }] =
    useSharePadWithSecret();
  const [shareSecret, setShareSecret] = useState<string>();

  if (loading) {
    return <LoadingSpinnerPage />;
  }

  if (error || !data) {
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
      <NotebookTopbar
        workspaceName={data.getPadById?.workspace.name || ''}
        notebookName={data.getPadById?.name || '<unnamed notebook>'}
        workspaceOnClick={() => history.push(`/workspaces/${workspaceId}`)}
        users={data.getPadById?.access.users || []}
        isAdmin={data.getPadById?.myPermissionType === 'ADMIN'}
        link={
          shareSecret
            ? getSecretPadLink(workspaceId, padId, shareSecret)
            : 'Loading...'
        }
        shareToggleOnClick={async () => {
          if (!shareSecret && !secretLoading) {
            const response = await sharePadWithSecret({
              variables: {
                id: padId,
                permissionType: PermissionType.READ,
                canComment: false,
              },
            });
            if (response?.data?.sharePadWithSecret) {
              setShareSecret(response.data.sharePadWithSecret);
            }
          }
        }}
      />
      <EditorWrapper>
        <EditorInner>
          {data && data.getPadById && (
            <Editor
              padId={data.getPadById.id}
              readOnly={data.getPadById.myPermissionType === 'READ'}
              authSecret={secret}
              autoFocus
            />
          )}
        </EditorInner>
      </EditorWrapper>
    </Wrapper>
  );
};
