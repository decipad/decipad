import { useToast } from '@decipad/toast';
import { UpdatePrompt } from '@decipad/ui';
import type { FC, PropsWithChildren } from 'react';
import { useCallback, useEffect, useRef } from 'react';
// eslint-disable-next-line import/no-unresolved
import { useRegisterSW } from 'virtual:pwa-register/react';
import { UpdatesContextProvider } from './UpdatesProvider';

const updateIntervalMS = 60 * 1000; // check for updates every minute

export const UpdatesHandler: FC<PropsWithChildren> = ({ children }) => {
  const toast = useToast();
  // const updateInterval = useRef<NodeJS.Timer | null>(null);
  //
  // const onRegisteredSW = useCallback(
  //   (_: string, r: ServiceWorkerRegistration | undefined) => {
  //     // eslint-disable-next-line no-console
  //     console.log('SW Registered: ', r);
  //     if (!r) {
  //       return;
  //     }
  //     if (updateInterval.current) {
  //       clearInterval(updateInterval.current);
  //     }
  //     updateInterval.current = setInterval(() => {
  //       // eslint-disable-next-line no-console
  //       console.log('SW: Checking for updates');
  //       r.update();
  //     }, updateIntervalMS);
  //   },
  //   []
  // );
  //
  // const {
  //   needRefresh: [needRefresh],
  //   updateServiceWorker,
  // } = useRegisterSW({
  //   onRegisteredSW,
  //   onRegisterError(error) {
  //     console.warn('SW registration error', error);
  //   },
  // });
  //
  // const triggerReload = useCallback(
  //   () => updateServiceWorker(true),
  //   [updateServiceWorker]
  // );
  //
  // useEffect(() => {
  //   if (needRefresh) {
  //     // eslint-disable-next-line no-console
  //     console.log('SW: needs refresh');
  //     toast(
  //       <UpdatePrompt
  //         // eslint-disable-next-line react-hooks/rules-of-hooks
  //         onReload={triggerReload}
  //       />,
  //       'info',
  //       {
  //         autoDismiss: true,
  //       }
  //     );
  //   }
  // }, [needRefresh, toast, triggerReload]);

  return (
    <UpdatesContextProvider hasUpdate={false}>
      {children}
    </UpdatesContextProvider>
  );
};
