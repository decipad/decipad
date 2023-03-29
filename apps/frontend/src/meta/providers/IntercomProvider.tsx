import { createHmac } from 'crypto';
import { useSession } from 'next-auth/react';
import { FC, ReactNode } from 'react';
import { IntercomProvider as Provider } from 'react-use-intercom';

export const IntercomProvider: FC<{ readonly children: ReactNode }> = ({
  children,
}) => {
  const session = useSession();
  let userHash;

  console.log('useSession ', session);

  if (
    /*process.env.REACT_APP_INTERCOM_SECRET_ID &&*/ session?.data?.user?.email
  ) {
    const hmac = createHmac('sha256', '123');
    hmac.update(session.data.user.email);
    userHash = hmac.digest('hex');
  }

  return (
    <Provider
      appId={process.env.REACT_APP_INTERCOM_APP_ID!}
      autoBoot
      autoBootProps={{
        email: session.data?.user?.email,
        name: session.data?.user?.name,
        userHash,
      }}
      shouldInitialize={session.status === 'authenticated'}
    >
      {children}
    </Provider>
  );
};
