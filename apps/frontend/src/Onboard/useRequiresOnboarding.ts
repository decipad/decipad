import { isFlagEnabled } from '@decipad/feature-flags';
import { useSession } from 'next-auth/react';
import { useUserQuery } from '../graphql';

export const useRequiresOnboarding = () => {
  const session = useSession();
  const [userResult] = useUserQuery();
  return (
    isFlagEnabled('ONBOARDING_ACCOUNT_SETUP') &&
    session.status === 'authenticated' &&
    userResult.data != null &&
    userResult.data.self != null &&
    !userResult.data.self.onboarded
  );
};
