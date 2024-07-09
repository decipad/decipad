import type { ToastContextType } from '@decipad/toast';

declare module './downloadPdf' {
  export const downloadPDF: (
    nId: string,
    toast: ToastContextType
  ) => Promise<void>;
}
