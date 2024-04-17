/* eslint-disable import/no-unresolved */
import { useToast } from '@decipad/toast';
import { UpdatePrompt } from '@decipad/ui';
import type { FC, PropsWithChildren } from 'react';
import { useCallback, useEffect, useRef } from 'react';
import { UpdatesContextProvider } from './UpdatesProvider';

// @ts-ignore
import { useRegisterSW } from 'virtual:pwa-register/react';

//
// We have a few @ts-ignore's
// Because our current setup doesn't enjoy the virtual modules
//
// But you do get auto complete using the LSP, so I guess that's ok.
//

const updateIntervalMS = 60 * 1000; // check for updates every minute

export const UpdatesHandler: FC<PropsWithChildren> = ({ children }) => {
  const toast = useToast();
  const updateInterval = useRef<NodeJS.Timer | null>(null);

  const onRegisteredSW = useCallback(
    (_: string, r: ServiceWorkerRegistration | undefined) => {
      // eslint-disable-next-line no-console
      console.log('SW Registered: ', r);
      if (!r) {
        return;
      }
      if (updateInterval.current) {
        clearInterval(updateInterval.current);
      }
      updateInterval.current = setInterval(() => {
        // eslint-disable-next-line no-console
        console.log('SW: Checking for updates');
        r.update();
      }, updateIntervalMS);
    },
    []
  );

  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    immediate: false,
    onRegisteredSW,
    // @ts-ignore
    onRegisterError(error) {
      console.warn('SW registration error', error);
    },
  });

  useEffect(() => {
    if (needRefresh) {
      // eslint-disable-next-line no-console
      console.log('SW needs refresh');
    }
  }, [needRefresh]);

  const triggerReload = useCallback(() => {
    // eslint-disable-next-line no-console
    console.log('SW: Reloading');
    updateServiceWorker(true);
  }, [updateServiceWorker]);

  useEffect(() => {
    if (needRefresh) {
      // eslint-disable-next-line no-console
      console.log('SW: needs refresh');
      toast(<UpdatePrompt onReload={triggerReload} />, 'info', {
        autoDismiss: false,
      });
    }
  }, [needRefresh, toast, triggerReload]);

  return (
    <UpdatesContextProvider
      hasUpdate={needRefresh}
      triggerReload={triggerReload}
    >
      {children}
    </UpdatesContextProvider>
  );
};
