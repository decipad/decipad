import { useCanUseDom } from '@decipad/react-utils';
import { ToastContext } from '@decipad/toast';
import { ComponentType } from 'react';
import * as ReactToastNotifications from 'react-toast-notifications';
import { Toast } from '../../atoms';
import { toastTransitionDelay } from '../../primitives';

const ToastProvider: React.FC<React.PropsWithChildren<unknown>> = ({
  children,
}) => {
  const { addToast } = ReactToastNotifications.useToasts();
  return (
    (useCanUseDom() && (
      <ToastContext.Provider
        value={(message, type, options = {}) => {
          addToast(message, { appearance: type, ...options });
        }}
      >
        {children}
      </ToastContext.Provider>
    )) || <>{children}</>
  );
};

export const ToastDisplay: React.FC<React.PropsWithChildren<unknown>> = ({
  children,
}) => {
  return (
    (useCanUseDom() && (
      <ReactToastNotifications.ToastProvider
        components={{
          Toast: Toast as ComponentType<ReactToastNotifications.ToastProps>,
        }}
        autoDismiss
        autoDismissTimeout={toastTransitionDelay}
        placement="top-center"
      >
        <ToastProvider>{children}</ToastProvider>
      </ReactToastNotifications.ToastProvider>
    )) || <>{children}</>
  );
};
