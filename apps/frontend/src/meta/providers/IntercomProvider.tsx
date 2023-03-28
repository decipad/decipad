import { createHmac } from 'crypto';
import { useSession } from 'next-auth/react';
import { FC, ReactNode } from 'react';
import { IntercomProvider as Provider } from 'react-use-intercom';

export const IntercomProvider: FC<{ readonly children: ReactNode }> = ({
  children,
}) => {
  const session = useSession();
  let userHash;

  if (process.env.REACT_APP_INTERCOM_APP_ID && session?.data?.user?.email) {
    const hmac = createHmac('sha256', process.env.REACT_APP_INTERCOM_APP_ID);
    hmac.update(session.data.user.email);
    userHash = hmac.digest('hex');
  }

  console.log('userHash: ', userHash);
  console.log('session?.data?.user?.email: ', session?.data?.user?.email);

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
