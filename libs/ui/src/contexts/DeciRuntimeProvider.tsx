import React, { useEffect, useState } from 'react';
import { useSession } from 'next-auth/client';
import { DeciRuntimeContext } from './DeciRuntimeContext';
import { DeciRuntime } from '@decipad/runtime'
import { nanoid } from 'nanoid'

export function DeciRuntimeProvider({ children }) {
  const [session] = useSession();
  const [runtime, setRuntime] = useState(null);

  console.log('SESSION:', session)

  useEffect(() => {
    if (session && session.user && session.user.id) {
      console.log('CREATING RUNTIME')
      const r = new DeciRuntime(session.user.id as string, nanoid());
      r.setSession(session)
      setRuntime(r)
      return () => r.stop()
    }
  }, [session && session.user && session.user.id])

  return (
    <DeciRuntimeContext.Provider value={runtime}>
      { children }
    </DeciRuntimeContext.Provider>
  );
}