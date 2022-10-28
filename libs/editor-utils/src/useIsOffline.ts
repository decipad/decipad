import { useCallback, useEffect, useState } from 'react';

export const useIsOffline = () => {
  const [isOffline, setIsOffline] = useState(false);

  const handleOfflineStatusChange = useCallback(() => {
    if (navigator.onLine !== !isOffline) {
      setIsOffline(!navigator.onLine);
    }
  }, [isOffline]);

  useEffect(() => {
    global.addEventListener('online', handleOfflineStatusChange);
    global.addEventListener('offline', handleOfflineStatusChange);

    return () => {
      global.removeEventListener('online', handleOfflineStatusChange);
      global.removeEventListener('offline', handleOfflineStatusChange);
    };
  }, [handleOfflineStatusChange]);

  return { isOffline };
};
