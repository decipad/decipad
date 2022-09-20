import { useToast } from '@decipad/toast';
import { UpdatePrompt } from '@decipad/ui';
import { useCallback, useEffect } from 'react';

const checkForUpdatesIntervalMs = 10000;

export const UpdatesHandler = () => {
  const toast = useToast();

  const onReload = useCallback(() => {
    window.location.reload();
  }, []);

  const onUpdateFound = useCallback(() => {
    toast(<UpdatePrompt onReload={onReload} />, 'warning', {
      autoDismiss: false,
    });
  }, [onReload, toast]);

  useEffect(() => {
    let registration: ServiceWorkerRegistration | undefined;
    if ('serviceWorker' in navigator) {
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
  });

  useEffect(() => {
    const interval = setInterval(async () => {
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration) {
        registration.update();
      }
    }, checkForUpdatesIntervalMs);

    return () => clearInterval(interval);
  }, []);

  return <></>;
};
