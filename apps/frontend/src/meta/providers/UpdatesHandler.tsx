import { useToast } from '@decipad/toast';
import { UpdatePrompt } from '@decipad/ui';
import { useCallback, useEffect, useState } from 'react';

const checkForUpdatesIntervalMs = 60_000;

export const UpdatesHandler = () => {
  const toast = useToast();
  const [foundUpdate, setFoundUpdate] = useState(false);

  const onReload = useCallback(() => {
    window.location.reload();
  }, []);

  const onUpdateFound = useCallback(() => {
    if (!foundUpdate) {
      setFoundUpdate(true);
      toast(<UpdatePrompt onReload={onReload} />, 'warning', {
        autoDismiss: false,
      });
    }
  }, [foundUpdate, onReload, toast]);

  useEffect(() => {
    let registration: ServiceWorkerRegistration | undefined;
    if (!foundUpdate && 'serviceWorker' in navigator) {
      (async () => {
        registration = await navigator.serviceWorker.getRegistration();
        if (registration) {
          registration.addEventListener('updatefound', onUpdateFound);
        }
      })();
    }

    return () => {
      if (registration) {
        registration.removeEventListener('updatefound', onUpdateFound);
      }
    };
  }, [foundUpdate, onUpdateFound]);

  useEffect(() => {
    const interval = setInterval(async () => {
      if (!foundUpdate) {
        const registration = await navigator.serviceWorker.getRegistration();
        if (registration) {
          registration.update();
        }
      }
    }, checkForUpdatesIntervalMs);

    return () => clearInterval(interval);
  }, [foundUpdate]);

  return <></>;
};
