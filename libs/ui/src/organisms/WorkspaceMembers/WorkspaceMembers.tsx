import { css } from '@emotion/react';
import { Button, CollabMember, InputField } from '../../atoms';
import { CollabAccessDropdown } from '../../molecules';
import { useState } from 'react';
import { PermissionType } from '../../types';
import { Check, Loading } from '../../icons';
import { NotebookAvatar } from '../../molecules/NotebookAvatars/NotebookAvatars';

type WorkspaceMembersProps = {
  workspaceId: string;
  workspaceMembers: NotebookAvatar[];
  onInvite: (
    workspaceId: string,
    email: string,
    permission: PermissionType
  ) => void;
};

const CheckMark = () => <Check width="16px" style={{ marginRight: '6px' }} />;
const LoadingDots = () => (
  <Loading width="24px" style={{ marginRight: '6px' }} />
);

export const WorkspaceMembers: React.FC<WorkspaceMembersProps> = ({
  onInvite,
  workspaceId,
  workspaceMembers,
}) => {
  const [email, setEmail] = useState('');
  const [loading, setIsLoading_] = useState(false);
  const [success, setSuccess_] = useState(false);
  // TODO: fix input floating label
  const [permission, setPermission] = useState<PermissionType>('WRITE');

  return (
    <div css={{ marginBottom: '42px' }}>
      <div css={invitationFormStyles}>
        <div css={inputContainerStyles}>
          <InputField
            placeholder="Enter email address"
            value={email}
            onChange={setEmail}
            // onEnter={handleAddCollaborator}
          />

          <span css={inputAccessPickerStyles}>
            <CollabAccessDropdown
              isInvitationPicker
              currentPermission={permission}
              onChange={setPermission}
            />
          </span>
        </div>

        <Button
          size="extraSlim"
          onClick={() => {
            onInvite(workspaceId, email, permission);
          }}
          testId="send-invitation"
        >
          <div css={invitationButtonContentStyles}>
            {success && <CheckMark />}
            {loading && <LoadingDots />}
            Send invitation
          </div>
        </Button>
      </div>

      <div css={{ margin: '16px 0' }}>
        {workspaceMembers.map((member) => (
          <div css={collaboratorStyles}>
            <CollabMember key={member.user.id} avatar={member} />
          </div>
        ))}
      </div>
    </div>
  );
};

const inputContainerStyles = css({
  position: 'relative',
  flexGrow: 1,
});

const inputAccessPickerStyles = css({
  position: 'absolute',
  right: '2px',
  bottom: 0,
  top: 0,
  marginTop: 'auto',
  marginBottom: 'auto',
  height: 'fit-content',
});

const invitationFormStyles = css({
  gap: '8px',
  display: 'flex',
  flexDirection: 'row',
  input: {
    paddingTop: '7px',
    paddingBottom: '7px',
    fontSize: '13px',
    lineHeight: '100%',
    width: '100%',
  },
});

const invitationButtonContentStyles = css({
  height: '20px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexGrow: 0,
});

const collaboratorStyles = css({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  gap: '8px',
});
