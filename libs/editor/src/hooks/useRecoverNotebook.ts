import { useIsOffline } from '@decipad/editor-utils';
import { useCallback, useEffect, useRef, useState } from 'react';

const SHOW_RECOVERY_TIME = 15_000;

export function useRecoverNotebook(): [boolean, () => void] {
  const [showRecovery, setShowRecovery] = useState(false);
  const savedTimeout = useRef<NodeJS.Timeout | undefined>(undefined);
  const { isOffline } = useIsOffline();

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (!isOffline) {
        setShowRecovery(true);
      }
    }, SHOW_RECOVERY_TIME);
    savedTimeout.current = timeout;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const unsetTimer = useCallback(() => {
    if (savedTimeout.current) {
      clearTimeout(savedTimeout.current);
    }
  }, []);

  return [showRecovery, unsetTimer];
}
