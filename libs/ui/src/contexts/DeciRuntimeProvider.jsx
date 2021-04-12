import React, { useEffect, useState } from 'react';
import { useSession } from 'next-auth/client';
import { DeciRuntimeContext } from './DeciRuntimeContext';
import { DeciRuntime } from '@decipad/runtime'
import { nanoid } from 'nanoid'

export function DeciRuntimeProvider({ children }) {
  const [session] = useSession();
  const [runtime, setRuntime] = useState(null);

  useEffect(() => {
    if (session && session.user && session.user.id) {
      runtime = new DeciRuntime(session.user.id, nanoid());
      runtime.setSession(session)
      setRuntime(runtime)
    }
    return () => runtime.stop()
  }, [session && session.user && session.user.id])

  return (
    <DeciRuntimeContext.Provider value={runtime}>
      { children }
    </DeciRuntimeContext.Provider>
  );
}