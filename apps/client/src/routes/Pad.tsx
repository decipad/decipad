import { Editor } from '@decipad/editor';
import { LoadingSpinnerPage, PadTopbar } from '@decipad/ui';
import styled from '@emotion/styled';
import { FC } from 'react';
import { Link, useHistory, useLocation } from 'react-router-dom';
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

  // const [shareMenuOpen, setShareMenuOpen] = useState(false);
  // const [sharePadWithEmail] = useSharePadWithEmail();
  // const [sharePadWithSecret, { loading: secretLoading }] =
  //   useSharePadWithSecret();
  // const [shareSecret, setShareSecret] = useState<string>();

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
      {/* <TopBarWrapper>
        <LinkButton to={`/workspaces/${workspaceId}`}>
          <FiArrowLeft />
          Workspace
        </LinkButton>
        {enableShare && (
          <Button
            onClick={async () => {
              setShareMenuOpen(!shareMenuOpen);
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
          >
            Share
          </Button>
        )}
        {shareMenuOpen && (
          <Modal isOpen onClose={() => setShareMenuOpen(false)}>
            <ModalOverlay />
            <ModalBody>
              <ModalContent>
                <organisms.NotebookShareMenu
                  link={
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
                />
              </ModalContent>
            </ModalBody>
          </Modal>
        )}
        <a href="/docs" target="_blank" rel="noreferrer">
          Documentation
        </a>
      </TopBarWrapper> */}
      <PadTopbar
        workspaceName={data.getPadById?.workspace.name || ''}
        padName={data.getPadById?.name || '<unnamed-pad>'}
        workspaceOnClick={() => history.push(`/workspaces/${workspaceId}`)}
        users={data.getPadById?.access.users || []}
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
