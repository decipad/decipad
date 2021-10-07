import { QueryHookOptions, useQuery } from '@apollo/client';
import { Editor } from '@decipad/editor';
import {
  GetPadById,
  GetPadByIdVariables,
  GetWorkspaceById,
  GetWorkspaceByIdVariables,
  GET_PAD_BY_ID,
  GET_WORKSPACE_BY_ID,
  PermissionType,
  useSharePadWithEmail,
  useSharePadWithSecret,
} from '@decipad/queries';
import { LoadingSpinnerPage, PadTopbar } from '@decipad/ui';
import styled from '@emotion/styled';
import { signOut, useSession } from 'next-auth/client';
import { FC, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getSecretPadLink } from '../lib/secret';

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
  marginTop: '2rem',
});

const EditorInner = styled('div')({
  maxWidth: '120ch',
  margin: 'auto',
});

const useGetPadByIdQuery = (
  options: QueryHookOptions<GetPadById, GetPadByIdVariables>
) => useQuery<GetPadById, GetPadByIdVariables>(GET_PAD_BY_ID, options);

const useGetWorkspaceByIdQuery = (
  options: QueryHookOptions<GetWorkspaceById, GetWorkspaceByIdVariables>
) => useQuery(GET_WORKSPACE_BY_ID, options);

export interface PadProps {
  workspaceId: string;
  padId: string;
  // TODO make it so that only admins can share?
  enableShare?: boolean;
}

export const Pad = ({
  workspaceId,
  padId,
  enableShare = true,
}: PadProps): ReturnType<FC> => {
  // session handling
  const [session] = useSession();

  if (!session || !session.user) {
    throw new Error(
      'The dashboard topbar requires an active session and user account'
    );
  }

  // getting the secret
  const { search } = useLocation();
  const secret = new URLSearchParams(search).get('secret') ?? undefined;

  // sharing pad mutations
  const [sharePadWithEmail] = useSharePadWithEmail();
  const [sharePadWithSecret, { loading: secretLoading }] =
    useSharePadWithSecret();

  // states
  const [shareSecret, setShareSecret] = useState<string>();
  const [shareMenuOpen, setShareMenuOpen] = useState(false);

  // queries
  const {
    data: pad,
    loading: padLoading,
    error: padError,
  } = useGetPadByIdQuery({
    variables: { id: padId },
    // TODO share this with other queries, and the docsync authorization header
    context: secret
      ? { headers: { authorization: `Bearer ${secret}` } }
      : undefined,
  });

  const {
    data: workspace,
    loading: workspaceLoading,
    error: workspaceError,
  } = useGetWorkspaceByIdQuery({ variables: { id: workspaceId } });

  if (padLoading || workspaceLoading) {
    return <LoadingSpinnerPage />;
  }

  if (padError || workspaceError) {
    return (
      <ErrorWrapper>
        <ErrorHeader>Error loading pad: ${padError?.message}</ErrorHeader>
        <LinkButton to={`/workspaces/${workspaceId}`}>
          Back to workspace
        </LinkButton>
      </ErrorWrapper>
    );
  }

  return (
    <Wrapper>
      <PadTopbar
        workspaceId={workspaceId}
        workspaceName={workspace?.getWorkspaceById?.name ?? ''}
        padName={
          pad?.getPadById?.name !== ''
            ? pad?.getPadById?.name
            : '<unnamed-notebook>'
        }
        name={session.user.name}
        email={session.user.email ?? ''}
        onLogout={signOut}
        enableShare={enableShare}
        shareButtonOnClick={async () => {
          setShareMenuOpen(true);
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
        shareMenuLink={
          shareSecret
            ? getSecretPadLink(workspaceId, padId, shareSecret)
            : 'Loading...'
        }
        onShareWithEmail={async (email, write) => {
          await sharePadWithEmail({
            variables: {
              id: padId,
              email,
              permissionType: write
                ? PermissionType.WRITE
                : PermissionType.READ,
              canComment: true,
            },
          });
        }}
        shareModalOnClose={() => setShareMenuOpen(false)}
        shareMenuOpen={shareMenuOpen}
      />
      <EditorWrapper>
        <EditorInner>
          {pad && pad.getPadById && (
            <Editor
              padId={pad.getPadById.id}
              readOnly={pad.getPadById.myPermissionType === 'READ'}
              authSecret={secret}
              autoFocus
            />
          )}
        </EditorInner>
      </EditorWrapper>
    </Wrapper>
  );
};
