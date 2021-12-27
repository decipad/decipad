import { FC, useState, useEffect } from 'react';
import { Analytics } from '@segment/analytics-next';
import { useSession } from 'next-auth/client';
import { loadAnalytics } from '../../lib/analytics';

export function IdentifyUserAnalytics({
  children,
}: {
  children: JSX.Element;
}): ReturnType<FC> {
  const [analytics, setAnalytics] = useState<Analytics | void>();
  const [userId, setUserId] = useState<string | undefined>();
  const [session] = useSession();

  useEffect(() => {
    (async () => {
      setAnalytics(await loadAnalytics());
    })();
  }, []);

  useEffect(() => {
    if (analytics && session?.user && session.user.id !== userId) {
      setUserId(session.user.id);
      analytics.identify(session.user.id);
    }
  }, [analytics, session, userId]);

  return children;
}
