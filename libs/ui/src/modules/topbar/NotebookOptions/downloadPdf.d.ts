import type { ToastContextType } from '@decipad/toast';

declare module './downloadPdf' {
  export const downloadPDF: (
    nId: number,
    toast: ToastContextType
  ) => Promise<void>;
}
