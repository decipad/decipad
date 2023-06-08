import { create } from 'zustand';

interface UploadFileStore {
  dialogOpen: boolean;
  setDialogOpen: (isOpen: boolean) => void;

  fileType?: string;
  setFileType: (fileType: string | undefined) => void;

  resetStore: () => void;
}

export const useFileUploadStore = create<UploadFileStore>((set) => ({
  dialogOpen: false,
  setDialogOpen: (isOpen: boolean) => set(() => ({ dialogOpen: isOpen })),

  fileType: undefined,
  setFileType: (type: string | undefined) =>
    set(() => ({
      fileType: type,
    })),

  resetStore: () =>
    set(() => ({
      dialogOpen: false,
      fileType: undefined,
    })),
}));
