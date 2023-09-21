import { createContext, useContext } from 'react';

export type ToastStatus =
  | 'info'
  | 'success'
  | 'soft-warning'
  | 'warning'
  | 'error';

export type ToastType = {
  title: string | JSX.Element;
  description?: string;
  status: ToastStatus;
  duration?: number;
  open: boolean;
};

type ToastContextType = {
  (toast: Omit<ToastType, 'status' | 'open'>): string;
  success: (toast: Omit<ToastType, 'status' | 'open'>) => string;
  error: (toast: Omit<ToastType, 'status' | 'open'>) => string;
  warning: (toast: Omit<ToastType, 'status' | 'open'>) => string;
  info: (toast: Omit<ToastType, 'status' | 'open'>) => string;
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
