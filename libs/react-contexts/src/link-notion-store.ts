import { create } from 'zustand';

interface LinkNotionStore {
  dialogOpen: boolean;
  setNotionDialogOpen: (isOpen: boolean) => void;
  resetNotionStore: () => void;
}

export const useLinkNotionStore = create<LinkNotionStore>((set) => ({
  dialogOpen: false,
  setNotionDialogOpen: (isOpen: boolean) => set(() => ({ dialogOpen: isOpen })),

  resetNotionStore: () =>
    set(() => ({
      dialogOpen: false,
      fileType: undefined,
    })),
}));
