import { createContext, useContext } from 'react';

export type ToastStatus =
  | 'info'
  | 'success'
  | 'soft-warning'
  | 'warning'
  | 'error';

export type ToastType = {
  content: string | JSX.Element;
  status: ToastStatus;
  duration?: number;
  open: boolean;
};

type ToastContextType = {
  (
    content: ToastType['content'],
    status: ToastType['status'],
    duration?: ToastType['duration']
  ): string;
  success: (
    content: ToastType['content'],
    duration?: ToastType['duration']
  ) => string;
  error: (
    content: ToastType['content'],
    duration?: ToastType['duration']
  ) => string;
  warning: (
    content: ToastType['content'],
    duration?: ToastType['duration']
  ) => string;
  info: (
    content: ToastType['content'],
    duration?: ToastType['duration']
  ) => string;
};

type ToastContextImlpType = {
  sortToasts: () => void;
  toastElementsMapRef: React.MutableRefObject<Map<string, HTMLLIElement>>;
};

export const ToastContext = createContext<ToastContextType | undefined>(
  undefined
);

export const ToastContextImpl = createContext<ToastContextImlpType | undefined>(
  undefined
);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (context) return context;
  throw new Error('useToast must be used within Toasts');
};

export const useToastContext = () => {
  const context = useContext(ToastContextImpl);
  if (context) return context;
  throw new Error('useToast must be used within Toasts');
};
