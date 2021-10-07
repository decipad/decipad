import { Modal, ModalBody, ModalContent, ModalOverlay } from '@chakra-ui/react';
import { css } from '@emotion/react';
import { FC } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../atoms';
import { TinyArrow } from '../../icons';
import { AccountAvatarMenu, NotebookShareMenu } from '../../organisms';
import { grey100, grey300 } from '../../primitives';

const wrapperStyles = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  width: '100%',
});

const leftWrapperStyles = css({
  display: 'flex',
  alignItems: 'center',
});

const backButtonStyles = css({
  width: '28px',
  height: '28px',
  backgroundColor: grey100.rgb,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '28px',
  marginRight: '12px',
});

const backIconStyles = css({
  display: 'inline-block',
  width: '12px',
  height: '12px',
  transform: 'rotate(180deg) translateX(2px)',
});

const pathDividerStyles = css({
  margin: '0 6px',
});

const grayColorStyles = css({
  color: grey300.rgb,
});

const rightWrapperStyles = css({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
});

interface PadTopbarProps {
  workspaceId: string;
  workspaceName: string;
  padName?: string;
  name: string;
  email: string;
  onLogout?: () => void;
  shareButtonOnClick?: () => void;
  shareMenuLink: string;
  onShareWithEmail?: (email: string, write: boolean) => void | Promise<void>;
  enableShare?: boolean;
  shareMenuOpen: boolean;
  shareModalOnClose: () => void;
}

export const PadTopbar = ({
  workspaceId,
  workspaceName,
  padName,
  name,
  email,
  onLogout,
  shareButtonOnClick,
  shareMenuLink,
  onShareWithEmail,
  enableShare,
  shareMenuOpen,
  shareModalOnClose,
}: PadTopbarProps): ReturnType<FC> => {
  return (
    <div css={wrapperStyles}>
      <div css={leftWrapperStyles}>
        <Link css={backButtonStyles} to={`/workspaces/${workspaceId}`}>
          <span css={backIconStyles}>
            <TinyArrow direction="right" />
          </span>
        </Link>
        <Link css={grayColorStyles} to={`/workspaces/${workspaceId}`}>
          {workspaceName}
        </Link>
        <p css={[grayColorStyles, pathDividerStyles]}>/</p>
        <p>{padName}</p>
      </div>
      <div css={rightWrapperStyles}>
        <AccountAvatarMenu name={name} email={email} onLogout={onLogout} />

        {/* Pad Sharing button and menu */}
        {enableShare && (
          <div>
            <Button extraSlim onClick={shareButtonOnClick}>
              Share
            </Button>
          </div>
        )}

        {shareMenuOpen && (
          <Modal isOpen onClose={shareModalOnClose}>
            <ModalOverlay />
            <ModalBody>
              <ModalContent>
                <NotebookShareMenu
                  link={shareMenuLink}
                  onShareWithEmail={onShareWithEmail}
                />
              </ModalContent>
            </ModalBody>
          </Modal>
        )}
      </div>
    </div>
  );
};
