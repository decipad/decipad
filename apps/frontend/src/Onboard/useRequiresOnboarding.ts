import { isServerSideRendering } from '@decipad/support';
import { DefaultSession } from 'next-auth';
import { useSession } from 'next-auth/react';

interface CustomerUser extends DefaultSession {
  onboarded?: boolean | null;
}

export const useRequiresOnboarding = () => {
  const session = useSession();
  const user = session.data?.user as CustomerUser | undefined;
  return (
    !isServerSideRendering() &&
    session.status === 'authenticated' &&
    user &&
    !user.onboarded
  );
};
