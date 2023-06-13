import { ComponentProps, useMemo } from 'react';
import { DashboardWorkspaceFragment } from '@decipad/graphql-client';
import { useSession } from 'next-auth/react';
import { User } from '@decipad/interfaces';
import { ClosableModal, WorkspaceMembers } from '../../organisms';
import { EditMembersPaywall } from './EditMembersPaywall.private';
import { ClosableModalHeader } from '../../molecules';

type EditWorkspaceModalProps = {
  readonly closeHref: string;
  readonly currentWorkspace: DashboardWorkspaceFragment;
} & Pick<ComponentProps<typeof ClosableModalHeader>, 'Heading'>;

const STRIPE_PAYMENT_LINK = 'https://buy.stripe.com/test_7sI16U2EX4xcgVO000';

export const EditMembersModal: React.FC<EditWorkspaceModalProps> = ({
  closeHref,
  currentWorkspace,

  ...modalProps
}) => {
  const { data: session } = useSession();
  const user = session?.user as User;
  const currentUserId = user?.id;

  const members = useMemo(
    () => [
      ...(currentWorkspace.access?.users ?? []),
      ...(currentWorkspace.access?.roles?.flatMap((access) =>
        access.role.users?.map((roleUser) => ({
          permission: access.permission,
          user: roleUser,
          canComment: true,
        }))
      ) ?? []),
    ],
    [currentWorkspace]
  );

  if (!currentWorkspace.isPremium) {
    const paymentLink = `${STRIPE_PAYMENT_LINK}?client_reference_id=${currentWorkspace.id}`;
    return (
      <EditMembersPaywall closeHref={closeHref} paymentHref={paymentLink} />
    );
  }

  return (
    <ClosableModal
      {...modalProps}
      title="Workspace members"
      closeAction={closeHref}
    >
      <WorkspaceMembers
        currentUserId={currentUserId}
        workspaceMembers={members}
        workspaceId={currentWorkspace.id}
      />
    </ClosableModal>
  );
};
