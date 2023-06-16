/* istanbul ignore file */
import { isFlagEnabled } from '@decipad/feature-flags';

type WorkspaceTrait = {
  id: string;
  isPremium?: boolean | null;
};

type NotebookAvatarTrait = {
  user: { id: string };
  permission: string;
};

const MAX_NOTEBOOK_COLLABORATORS = 3;
const STRIPE_CUSTOMER_PORTAL_LINK =
  'https://billing.stripe.com/p/login/test_3cseXB8O17p9eMo000';

export const useStripeLinks = (workspace: WorkspaceTrait) => {
  // const canSubscribe =
  //   isFlagEnabled('WORKSPACE_PREMIUM_FEATURES') && !workspace.isPremium;
  const canManage =
    isFlagEnabled('WORKSPACE_PREMIUM_FEATURES') && workspace.isPremium;

  return {
    //   paymentLink: canSubscribe ? paymentLink : undefined,
    customerPortalLink: canManage ? STRIPE_CUSTOMER_PORTAL_LINK : undefined,
  };
};

export const useStripeCollaborationRules = (
  usersWithAccess: NotebookAvatarTrait[] = [],
  usersFromTeam: NotebookAvatarTrait[] = []
) => {
  const teamExcludingAdmins = usersFromTeam.filter(
    (member) => member.permission !== 'ADMIN'
  );

  if (teamExcludingAdmins.length > 0) {
    return {
      canInvite: true,
      canRemove: true,
    };
  }

  if (usersWithAccess.length >= MAX_NOTEBOOK_COLLABORATORS) {
    return {
      canInvite: false,
      canRemove: true,
    };
  }

  return {
    canInvite: true,
    canRemove: true,
  };
};
