import { useEffect, useState } from 'react';

const SHOW_RECOVERY_TIME = 15_000;

export function useRecoverNotebook(): boolean {
  const [showRecovery, setShowRecovery] = useState(false);

  useEffect(() => {
    setTimeout(() => {
      if ('navigator' in globalThis && navigator.onLine) {
        setShowRecovery(true);
      }
    }, SHOW_RECOVERY_TIME);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return showRecovery;
}
