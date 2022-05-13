import { ErrorPage as ErrorPageUi } from '@decipad/ui';
import { useSession } from 'next-auth/client';
import { FC, ComponentProps } from 'react';

export const ErrorPage: FC<
  Omit<ComponentProps<typeof ErrorPageUi>, 'authenticated'>
> = (props) => {
  const [session] = useSession();
  return <ErrorPageUi {...props} authenticated={!!session} />;
};
