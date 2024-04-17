import { isFlagEnabled } from '@decipad/feature-flags';
import { isServerSideRendering } from '@decipad/support';
import type { User } from '@decipad/interfaces';
import { useSession } from 'next-auth/react';

export const useRequiresOnboarding = () => {
  const session = useSession();
  const user = session.data?.user as User | undefined;
  return (
    isFlagEnabled('ONBOARDING_ACCOUNT_SETUP') &&
    !isServerSideRendering() &&
    session.status === 'authenticated' &&
    user &&
    !user.onboarded
  );
};
