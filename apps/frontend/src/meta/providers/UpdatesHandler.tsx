import { useToast } from '@decipad/toast';
import { useCallback, useEffect } from 'react';

export const UpdatesHandler = () => {
  const toast = useToast();

  const onReload = useCallback(() => {
    window.location.reload();
  }, []);

  const onUpdateFound = useCallback(() => {
    toast(
      <span>
        There is a new version of Deci available.{' '}
        <a href="/" onClick={onReload}>
          Click here
        </a>{' '}
        to update.
      </span>,
      'info',
      {
        autoDismiss: false,
      }
    );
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

  return <></>;
};
