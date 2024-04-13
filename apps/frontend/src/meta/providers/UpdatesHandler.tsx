import { useToast } from '@decipad/toast';
import { UpdatePrompt } from '@decipad/ui';
import type { FC, PropsWithChildren } from 'react';
import { useCallback, useEffect } from 'react';
// eslint-disable-next-line import/no-unresolved
import { useRegisterSW } from 'virtual:pwa-register/react';
import { UpdatesContextProvider } from './UpdatesProvider';

export const UpdatesHandler: FC<PropsWithChildren> = ({ children }) => {
  const toast = useToast();
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegistered(r) {
      // eslint-disable-next-line no-console
      console.log('SW Registered: ', r);
    },
    onRegisterError(error) {
      console.warn('SW registration error', error);
    },
  });

  useEffect(() => {
    if (needRefresh) {
      toast(
        <UpdatePrompt
          // eslint-disable-next-line react-hooks/rules-of-hooks
          onReload={useCallback(() => updateServiceWorker(true), [])}
        />,
        'info',
        {
          autoDismiss: true,
        }
      );
    }
  }, [needRefresh, toast, updateServiceWorker]);

  return (
    <UpdatesContextProvider hasUpdate={needRefresh}>
      {children}
    </UpdatesContextProvider>
  );
};
