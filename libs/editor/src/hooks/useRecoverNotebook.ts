import { useCallback, useEffect, useState } from 'react';

const SHOW_RECOVERY_TIME = 20_000;

export function useRecoverNotebook(): [boolean, () => void] {
  const [showRecovery, setShowRecovery] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setTimeout(() => {
      if (!loaded) {
        setShowRecovery(true);
      }
    }, SHOW_RECOVERY_TIME);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onLoadCallback = useCallback(() => {
    if (!loaded) {
      setLoaded(true);
    }
  }, [loaded]);

  return [showRecovery, onLoadCallback];
}
